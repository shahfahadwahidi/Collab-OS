import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { signUp } from "@/app/auth/actions";
import { applyToCampaign, campaignInputSchema } from "@/lib/campaigns";
import { offerSchema } from "@/lib/collaborations";

type TestClient = SupabaseClient;

const env = {
  url: process.env.COLLABOS_TEST_SUPABASE_URL,
  key: process.env.COLLABOS_TEST_SUPABASE_PUBLISHABLE_KEY,
  brandEmail: process.env.COLLABOS_TEST_BRAND_EMAIL,
  brandPassword: process.env.COLLABOS_TEST_BRAND_PASSWORD,
  creatorEmail: process.env.COLLABOS_TEST_CREATOR_EMAIL,
  creatorPassword: process.env.COLLABOS_TEST_CREATOR_PASSWORD,
  serviceRoleKey: process.env.COLLABOS_TEST_SERVICE_ROLE_KEY,
  registrationEmail: process.env.COLLABOS_TEST_REGISTRATION_EMAIL,
  registrationPassword: process.env.COLLABOS_TEST_REGISTRATION_PASSWORD,
};

const hasRoleFixtures = Object.values({
  url: env.url,
  key: env.key,
  brandEmail: env.brandEmail,
  brandPassword: env.brandPassword,
  creatorEmail: env.creatorEmail,
  creatorPassword: env.creatorPassword,
}).every(Boolean);

const hasRegistrationFixture = Boolean(
  env.url && env.serviceRoleKey && env.registrationEmail && env.registrationPassword,
);

const integration = hasRoleFixtures ? describe : describe.skip;

function required(value: string | undefined, name: string): string {
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

function clientFor(key: string): TestClient {
  return createClient(required(env.url, "COLLABOS_TEST_SUPABASE_URL"), key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

async function signIn(email: string, password: string): Promise<TestClient> {
  const client = clientFor(required(env.key, "COLLABOS_TEST_SUPABASE_PUBLISHABLE_KEY"));
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`Test account sign-in failed: ${error.message}`);
  return client;
}

const unique = `qa-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
let brandClient: TestClient;
let creatorClient: TestClient;
let brandUserId: string;
let creatorUserId: string;
let brandId: string;
let creatorProfileId: string;
let campaignId: string;
let invitationCampaignId: string;
let applicationId: string;
let offerId: string;
let originalDisplayName: string | null = null;
let originalBio: string | null = null;

async function createCampaign(client: TestClient, name: string) {
  const { data: brand, error: brandError } = await client
    .from("brands")
    .select("id")
    .eq("profile_id", brandUserId)
    .single();
  if (brandError || !brand) throw new Error(brandError?.message ?? "Brand fixture missing");

  const { data: campaign, error } = await client
    .from("campaigns")
    .insert({
      brand_id: brand.id,
      name,
      brief: "Integration test campaign brief with enough detail for publishing and applications.",
      budget_min: 500,
      budget_max: 1500,
      currency: "USD",
      application_deadline: new Date(Date.now() + 86_400_000).toISOString(),
    })
    .select("id")
    .single();
  if (error || !campaign) throw new Error(error?.message ?? "Campaign fixture creation failed");

  const { error: eligibilityError } = await client.from("campaign_eligibility").insert({
    campaign_id: campaign.id,
    niches: ["wellness"],
    platforms: ["instagram"],
    locations: ["US"],
    content_formats: ["reel"],
  });
  if (eligibilityError) throw new Error(`Eligibility fixture failed: ${eligibilityError.message}`);

  const { data: published, error: publishError } = await client.rpc("publish_campaign", {
    target_campaign_id: campaign.id,
  });
  if (publishError || !published)
    throw new Error(publishError?.message ?? "Campaign publish failed");
  return campaign.id as string;
}

integration("CollabOS Supabase integration", () => {
  beforeAll(async () => {
    brandClient = await signIn(
      required(env.brandEmail, "COLLABOS_TEST_BRAND_EMAIL"),
      required(env.brandPassword, "COLLABOS_TEST_BRAND_PASSWORD"),
    );
    creatorClient = await signIn(
      required(env.creatorEmail, "COLLABOS_TEST_CREATOR_EMAIL"),
      required(env.creatorPassword, "COLLABOS_TEST_CREATOR_PASSWORD"),
    );

    const [{ data: brandUser }, { data: creatorUser }] = await Promise.all([
      brandClient.auth.getUser(),
      creatorClient.auth.getUser(),
    ]);
    if (!brandUser.user || !creatorUser.user) throw new Error("Role fixture session missing");
    brandUserId = brandUser.user.id;
    creatorUserId = creatorUser.user.id;

    const [{ data: brand }, { data: creator }, { data: profile }] = await Promise.all([
      brandClient.from("brands").select("id").eq("profile_id", brandUserId).single(),
      creatorClient.from("creator_profiles").select("id").eq("profile_id", creatorUserId).single(),
      creatorClient.from("profiles").select("display_name,bio").eq("id", creatorUserId).single(),
    ]);
    if (!brand || !creator || !profile) throw new Error("Role fixture onboarding is incomplete");
    brandId = brand.id;
    creatorProfileId = creator.id;
    originalDisplayName = profile.display_name;
    originalBio = profile.bio;
  });

  afterAll(async () => {
    if (brandClient && (campaignId || invitationCampaignId)) {
      await brandClient
        .from("campaigns")
        .delete()
        .in("id", [campaignId, invitationCampaignId].filter(Boolean));
    }
    if (creatorClient && creatorUserId && originalDisplayName !== undefined) {
      await creatorClient
        .from("profiles")
        .update({ display_name: originalDisplayName, bio: originalBio })
        .eq("id", creatorUserId);
    }
  });

  it("preserves authenticated sessions for both roles", async () => {
    const [{ data: brandSession }, { data: creatorSession }] = await Promise.all([
      brandClient.auth.getSession(),
      creatorClient.auth.getSession(),
    ]);
    expect(brandSession.session?.user.id).toBe(brandUserId);
    expect(creatorSession.session?.user.id).toBe(creatorUserId);
  });

  it("reads and restores a creator profile update", async () => {
    const { error: updateError } = await creatorClient
      .from("profiles")
      .update({
        display_name: `${originalDisplayName ?? "Creator"} ${unique}`,
        bio: "QA-only profile update",
      })
      .eq("id", creatorUserId);
    expect(updateError).toBeNull();
    const { data, error } = await creatorClient
      .from("profiles")
      .select("display_name,bio")
      .eq("id", creatorUserId)
      .single();
    expect(error).toBeNull();
    expect(data?.bio).toBe("QA-only profile update");
  });

  it("creates, publishes, and retrieves a campaign owned by the brand", async () => {
    campaignId = await createCampaign(brandClient, `Integration campaign ${unique}`);
    const { data, error } = await brandClient
      .from("campaigns")
      .select("id,brand_id,status")
      .eq("id", campaignId)
      .single();
    expect(error).toBeNull();
    expect(data).toMatchObject({ id: campaignId, brand_id: brandId, status: "active" });
  });

  it("allows a creator to apply and prevents a duplicate application", async () => {
    const { data: application, error } = await creatorClient.rpc("apply_to_campaign", {
      target_campaign_id: campaignId,
      application_pitch: "This is a sufficiently detailed integration-test pitch for the campaign.",
      application_rate: 800,
    });
    expect(error).toBeNull();
    expect(application).toBeTruthy();
    applicationId = application.id;
    const { data: persisted, error: persistedError } = await brandClient
      .from("campaign_applications")
      .select("id,campaign_id,creator_profile_id")
      .eq("id", applicationId)
      .single();
    expect(persistedError).toBeNull();
    expect(persisted).toMatchObject({
      id: applicationId,
      campaign_id: campaignId,
      creator_profile_id: creatorProfileId,
    });

    const duplicate = await creatorClient.rpc("apply_to_campaign", {
      target_campaign_id: campaignId,
      application_pitch: "This duplicate application should be rejected by the database.",
      application_rate: 800,
    });
    expect(duplicate.data).toBeNull();
    expect(duplicate.error?.message).toMatch(/already exists/i);
  });

  it("allows the brand to invite the creator and the creator to read the invitation", async () => {
    invitationCampaignId = await createCampaign(brandClient, `Invitation campaign ${unique}`);
    const { data: invitation, error } = await brandClient.rpc("invite_creator", {
      target_campaign_id: invitationCampaignId,
      target_creator_profile_id: creatorProfileId,
      invitation_message: "Integration-test invitation",
    });
    expect(error).toBeNull();
    expect(invitation).toBeTruthy();

    const { data: visible, error: readError } = await creatorClient
      .from("campaign_invitations")
      .select("id,campaign_id,creator_profile_id")
      .eq("id", invitation.id)
      .single();
    expect(readError).toBeNull();
    expect(visible).toMatchObject({
      campaign_id: invitationCampaignId,
      creator_profile_id: creatorProfileId,
    });
  });

  it("creates an offer and lets the addressed creator decline it", async () => {
    const { data: offer, error } = await brandClient.rpc("send_collaboration_offer", {
      target_campaign_id: campaignId,
      target_creator_profile_id: creatorProfileId,
      offer_amount: 800,
      offer_currency: "USD",
      offer_terms: { deliverables: "1 reel", deadline: "2027-01-20", revisions: 1 },
    });
    expect(error).toBeNull();
    expect(offer).toBeTruthy();
    offerId = offer.id;

    const { data: response, error: responseError } = await creatorClient.rpc("respond_to_offer", {
      target_offer_id: offerId,
      next_status: "declined",
    });
    expect(responseError).toBeNull();
    expect(response).toMatchObject({ id: offerId, status: "declined" });
  });

  it("prevents a creator from mutating a brand-owned campaign", async () => {
    const { data, error } = await creatorClient
      .from("campaigns")
      .update({ brief: "Unauthorized integration-test mutation" })
      .eq("id", campaignId)
      .select("id")
      .maybeSingle();
    expect(error).toBeNull();
    expect(data).toBeNull();
  });

  it("rejects invalid server-action input before a backend write", async () => {
    expect(
      campaignInputSchema.safeParse({ name: "x", brief: "short", currency: "USD" }).success,
    ).toBe(false);
    expect(offerSchema.safeParse({ campaignId: "bad" }).success).toBe(false);
    await expect(applyToCampaign("bad", "short", -1)).rejects.toThrow();
    const registration = await signUp({
      email: "not-an-email",
      password: "short",
      displayName: "",
      accountType: "brand",
    });
    expect(registration.error).toBeTruthy();
  });
});

describe.skipIf(!hasRegistrationFixture)("CollabOS registration integration", () => {
  it("registers and removes a disposable test account", async () => {
    const email = `${required(env.registrationEmail, "COLLABOS_TEST_REGISTRATION_EMAIL").split("@")[0]}+${Date.now()}@${required(env.registrationEmail, "COLLABOS_TEST_REGISTRATION_EMAIL").split("@")[1]}`;
    const password = required(env.registrationPassword, "COLLABOS_TEST_REGISTRATION_PASSWORD");
    const client = clientFor(required(env.key, "COLLABOS_TEST_SUPABASE_PUBLISHABLE_KEY"));
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          onboarding_display_name: "Integration Registration",
          onboarding_account_type: "creator",
        },
      },
    });
    expect(error).toBeNull();
    expect(data.user?.email).toBe(email);
    if (data.user) {
      const admin = clientFor(required(env.serviceRoleKey, "COLLABOS_TEST_SERVICE_ROLE_KEY"));
      const { error: cleanupError } = await admin.auth.admin.deleteUser(data.user.id);
      expect(cleanupError).toBeNull();
    }
  });
});

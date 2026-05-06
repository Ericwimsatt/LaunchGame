export type UnityLaunchRequest = {
  username: string;
  entryAmountCents: number;
};

export type UnityLaunchResult = {
  launched: boolean;
  reason: string;
};

export async function launchUnityGameStub(
  request: UnityLaunchRequest,
): Promise<UnityLaunchResult> {
  console.log("Unity launch requested", request);

  return {
    launched: false,
    reason: "Unity game not configured yet. Stub launch only.",
  };
}

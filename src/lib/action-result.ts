export type ActionResult = {
  ok: boolean;
  message: string;
  redirectTo?: string;
};

export function actionOk(message: string, redirectTo?: string): ActionResult {
  return { ok: true, message, redirectTo };
}

export function actionFail(message: string): ActionResult {
  return { ok: false, message };
}

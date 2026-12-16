/**
 * A one-line confirmation after something the operator did, shown by
 * <Toaster />. Fired as a window event so any component can confirm an action
 * without threading callbacks through the tree.
 */
export const TOAST_EVENT = "securemesh:toast";

export interface ToastDetail {
  message: string;
}

export function notify(message: string): void {
  window.dispatchEvent(new CustomEvent<ToastDetail>(TOAST_EVENT, { detail: { message } }));
}

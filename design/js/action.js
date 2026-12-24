// Action feedback state machine (see docs/design-language.md, "Action feedback").
//   idle -> pending -> confirmed | saved | failed
// A second activation while pending, saved or confirmed does nothing. After failed the action can run again, but
// only by a new explicit activation: nothing here retries by itself. Never auto-confirm.
//
// `task` resolves with 'confirmed' (the server has it) or 'saved' (kept on this device, not sent). A rejected
// promise is a failure.

export const ActionState = Object.freeze({
  Idle: 'idle',
  Pending: 'pending',
  Saved: 'saved',
  Confirmed: 'confirmed',
  Failed: 'failed',
});

export class ActionController {
  #state = ActionState.Idle;
  #listeners = new Set();

  get state() {
    return this.#state;
  }

  /** @param {(state: string) => void} listener  @returns {() => void} unsubscribe */
  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #set(next) {
    this.#state = next;
    for (const l of this.#listeners) l(next);
  }

  /** Runs `task` unless an action is already pending or finished. Resolves with the final state. */
  async run(task) {
    if (this.#state === ActionState.Pending || this.#state === ActionState.Confirmed || this.#state === ActionState.Saved) {
      return this.#state;
    }
    this.#set(ActionState.Pending);
    try {
      const result = await task();
      this.#set(result === 'saved' ? ActionState.Saved : ActionState.Confirmed);
    } catch {
      this.#set(ActionState.Failed);
    }
    return this.#state;
  }

  reset() {
    if (this.#state !== ActionState.Pending) this.#set(ActionState.Idle);
  }
}

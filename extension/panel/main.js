(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@openchamber/sdk/dist/api-version.js
  var OPENCHAMBER_SDK_CHANNEL = "openchamber.sdk";
  var OPENCHAMBER_SDK_API_VERSION = 1;

  // node_modules/@openchamber/sdk/dist/scrollbar-style.js
  var GUEST_SCROLLING_ATTRIBUTE = "data-oc-scrolling";
  var GUEST_SCROLLBAR_CSS = `
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [${GUEST_SCROLLING_ATTRIBUTE}] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [${GUEST_SCROLLING_ATTRIBUTE}]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;
  function installGuestScrollbarActivity(doc) {
    const root2 = doc.documentElement;
    if (root2.hasAttribute("data-oc-scrollbar-activity"))
      return;
    root2.setAttribute("data-oc-scrollbar-activity", "");
    const timers = /* @__PURE__ */ new WeakMap();
    doc.addEventListener("scroll", (event) => {
      const target = event.target === doc ? root2 : event.target;
      if (!(target instanceof Element))
        return;
      if (!target.hasAttribute("data-oc-scrolling"))
        target.setAttribute("data-oc-scrolling", "");
      const pending = timers.get(target);
      if (pending !== void 0)
        clearTimeout(pending);
      timers.set(target, setTimeout(() => {
        timers.delete(target);
        target.removeAttribute("data-oc-scrolling");
      }, 1e3));
    }, { capture: true, passive: true });
  }
  var GUEST_SCROLLBAR_SCRIPT = `(${installGuestScrollbarActivity.toString()})(document);`;

  // node_modules/@openchamber/sdk/dist/workspace.js
  var GUEST_STORAGE_KEY_MAX = 128;
  var GUEST_STORAGE_VALUE_BYTES = 65536;

  // node_modules/@openchamber/sdk/dist/shells.js
  var GUEST_SHELL_ID_MAX = 128;
  var GUEST_SHELL_OUTPUT_TAIL_MAX = 65536;

  // node_modules/@openchamber/sdk/dist/status-controls.js
  var GUEST_STATUS_CONTROLS_MAX = 4;
  var GUEST_STATUS_CONTROL_ID = /^[a-z][a-z0-9-]{0,39}$/;
  var GUEST_STATUS_CONTROL_LABEL_MAX = 60;
  var GUEST_STATUS_CONTROL_OPTIONS_MAX = 16;
  var GUEST_STATUS_CONTROL_VALUE_MAX = 80;
  var isControlObject = (value) => Object(value) === value && !Array.isArray(value);
  var hasOnlyKeys = (value, keys) => Object.keys(value).every((key) => keys.includes(key));
  var isLabel = (value) => String(value) === value && value.length >= 1 && value.length <= GUEST_STATUS_CONTROL_LABEL_MAX;
  var isValue = (value) => String(value) === value && value.length >= 1 && value.length <= GUEST_STATUS_CONTROL_VALUE_MAX;
  var isGuestStatusControls = (controls) => {
    if (!Array.isArray(controls) || controls.length > GUEST_STATUS_CONTROLS_MAX)
      return false;
    const ids = /* @__PURE__ */ new Set();
    for (const control of controls) {
      if (!isControlObject(control) || !GUEST_STATUS_CONTROL_ID.test(control.id) || !isLabel(control.label))
        return false;
      if (control.disabled !== void 0 && control.disabled !== true && control.disabled !== false)
        return false;
      if (ids.has(control.id))
        return false;
      ids.add(control.id);
      if (control.kind === "button") {
        if (!hasOnlyKeys(control, ["kind", "id", "label", "disabled"]))
          return false;
        continue;
      }
      if (control.kind !== "select" || !hasOnlyKeys(control, ["kind", "id", "label", "value", "options", "disabled"]))
        return false;
      if (!isValue(control.value) || !Array.isArray(control.options) || control.options.length < 1 || control.options.length > GUEST_STATUS_CONTROL_OPTIONS_MAX)
        return false;
      const values = /* @__PURE__ */ new Set();
      for (const option of control.options) {
        if (!isControlObject(option) || !hasOnlyKeys(option, ["value", "label"]) || !isValue(option.value) || !isLabel(option.label) || values.has(option.value))
          return false;
        values.add(option.value);
      }
      if (!values.has(control.value))
        return false;
    }
    return true;
  };

  // node_modules/@openchamber/sdk/dist/manifest.js
  var TRACKER_URL_TOKENS = ["{id}", "{segment}", "{segments+}"];
  var TRACKER_URL_TOKEN_SET = new Set(TRACKER_URL_TOKENS);

  // node_modules/@openchamber/sdk/dist/session-events.js
  var GUEST_SESSION_EVENT_TYPES = [
    "turn-finished",
    "turn-failed",
    "permission-asked",
    "question-asked",
    "turn-started",
    "session-created",
    "session-archived",
    "session-deleted"
  ];
  var SESSION_EVENTS_IDLE_MS = 10 * 6e4;
  var EVENT_TYPES = new Set(GUEST_SESSION_EVENT_TYPES);

  // node_modules/@openchamber/sdk/dist/service-host.js
  var SERVICE_SCHEDULE_IDLE_MS = 10 * 6e4;
  var MENTIONS_IDLE_MS = 10 * 6e4;

  // node_modules/@openchamber/sdk/dist/file-editor.js
  var GUEST_FILE_EDITOR_CONTENT_MAX = 2e7;
  var GUEST_FILE_EDITOR_VERSION_MAX = 256;
  var fileEditorPayloadSize = (value) => "bytes" in value ? value.bytes.byteLength : value.content.length;
  var sameFileEditorDocument = (left, right) => {
    if (left.path !== right.path || left.readOnly !== right.readOnly)
      return false;
    if (left.encoding === "text" || right.encoding === "text") {
      return left.encoding === "text" && right.encoding === "text" && left.content === right.content;
    }
    if (left.bytes.byteLength !== right.bytes.byteLength)
      return false;
    for (let index = 0; index < left.bytes.byteLength; index += 1) {
      if (left.bytes[index] !== right.bytes[index])
        return false;
    }
    return true;
  };

  // node_modules/@openchamber/sdk/dist/popover.js
  var GUEST_POPOVER_ID = /^[A-Za-z0-9_-]{1,80}$/;
  var GUEST_POPOVER_COORDINATE_MAX = 1e5;
  var GUEST_POPOVER_WIDTH_MIN = 160;
  var GUEST_POPOVER_WIDTH_MAX = 640;
  var GUEST_POPOVER_HEIGHT_MIN = 48;
  var GUEST_POPOVER_HEIGHT_MAX = 480;
  var GUEST_POPOVER_DATA_MAX = 16e3;
  var GUEST_POPOVER_DATA_DEPTH_MAX = 32;
  var GUEST_POPOVER_SIDES = ["left", "right", "top", "bottom"];
  var hasBoundedJsonTree = (value, depth = 0, budget = { remaining: GUEST_POPOVER_DATA_MAX }) => {
    if (--budget.remaining < 0 || depth >= GUEST_POPOVER_DATA_DEPTH_MAX)
      return false;
    if (value === null)
      return true;
    const children = Array.isArray(value) ? value : Object(value) === value ? Object.values(value) : [];
    for (const item of children) {
      if (!hasBoundedJsonTree(item, depth + 1, budget))
        return false;
    }
    return true;
  };
  var isFiniteJson = (value) => {
    if (value === null || value === true || value === false)
      return true;
    if (Array.isArray(value))
      return Object.keys(value).every((key) => /^(0|[1-9]\d*)$/.test(key) && Number(key) < value.length) && value.every(isFiniteJson);
    if (Object(value) === value) {
      const prototype = Object.getPrototypeOf(value);
      return (prototype === null || prototype === Object.prototype) && Object.values(value).every(isFiniteJson);
    }
    return String(value) === value || Number.isFinite(value);
  };
  var isGuestPopoverRequest = (request) => {
    try {
      if (String(request.id) !== request.id || !GUEST_POPOVER_ID.test(request.id) || !Number.isFinite(request.anchor.x) || Math.abs(request.anchor.x) > GUEST_POPOVER_COORDINATE_MAX || !Number.isFinite(request.anchor.y) || Math.abs(request.anchor.y) > GUEST_POPOVER_COORDINATE_MAX || !Number.isFinite(request.anchor.width) || !Number.isFinite(request.anchor.height) || request.anchor.width <= 0 || request.anchor.height <= 0 || request.anchor.width > GUEST_POPOVER_COORDINATE_MAX || request.anchor.height > GUEST_POPOVER_COORDINATE_MAX || !Number.isInteger(request.width) || request.width < GUEST_POPOVER_WIDTH_MIN || request.width > GUEST_POPOVER_WIDTH_MAX || !Number.isInteger(request.height) || request.height < GUEST_POPOVER_HEIGHT_MIN || request.height > GUEST_POPOVER_HEIGHT_MAX || request.side !== void 0 && !GUEST_POPOVER_SIDES.includes(request.side) || request.focus !== void 0 && request.focus !== true && request.focus !== false || !hasBoundedJsonTree(request.data) || !isFiniteJson(request.data))
        return false;
      return JSON.stringify(request.data).length <= GUEST_POPOVER_DATA_MAX;
    } catch {
      return false;
    }
  };

  // node_modules/@openchamber/sdk/dist/contract.js
  var GUEST_BLOCK_ANSWER_MAX = 2e3;
  var GUEST_FILE_STAT_KINDS = ["file", "directory", "other", "missing"];
  var isStartSessionResult = (value) => Boolean(value && "sessionId" in value);
  var isPromptResult = (value) => Boolean(value && "sent" in value && !("sessionId" in value));
  var GUEST_COMMIT_SHA = /^[0-9a-f]{7,64}$/i;
  var isGuestCommitSha = (value) => GUEST_COMMIT_SHA.test(value);
  var GUEST_TOAST_MAX = 500;
  var GUEST_CLIPBOARD_TEXT_MAX = 32e3;
  var GUEST_COMPOSE_TEXT_MAX = 16e3;
  var GUEST_ATTACH_ID_MAX = 128;
  var GUEST_ATTACH_TITLE_MAX = 200;
  var GUEST_ATTACH_URL_MAX = 2e3;
  var GUEST_ATTACH_TEXT_MAX = 16e3;
  var GUEST_ATTACH_AUTHOR_MAX = 80;
  var GUEST_ATTACH_BRANCH_MAX = 200;
  var GUEST_ATTACH_DATA_MAX = 16e3;
  var GUEST_REQUEST_PATH_MAX = 2e3;
  var GUEST_REQUEST_TIMEOUT_MS = 2e4;
  var GUEST_FILE_PATH_MAX = 1024;
  var GUEST_FILE_CONTENT_MAX = 2e6;
  var GUEST_GENERATE_PROMPT_MAX = 64e3;
  var GUEST_GENERATE_SYSTEM_MAX = 8e3;
  var GUEST_GENERATE_OUTPUT_TOKENS_MAX = 4e3;
  var GUEST_GENERATE_TIMEOUT_MS = 96e4;
  var GUEST_GENERATE_LATE_KEEP_MS = 60 * 6e4;
  var GUEST_BADGE_MAX = 999;
  var GUEST_FRAME_HEIGHT_MAX = 1e4;
  var GUEST_RESOLVE_ERROR_MAX = 500;
  var HOST_REQUEST_ERROR_CODES = [
    "HOST_UNAVAILABLE",
    "HOST_TIMEOUT",
    "HOST_REJECTED",
    "DISCONNECTED",
    "DISABLED",
    "BAD_PATH",
    "NO_INTEGRATION",
    "NO_SERVICE",
    "SERVICE_FAILED",
    "REQUEST_FAILED",
    "RESPONSE_TOO_LARGE",
    "NO_SESSION",
    "SESSION_BUSY",
    "NOT_GRANTED",
    "NO_DIRECTORY",
    "NOT_FOUND",
    "FILE_TOO_LARGE",
    "DENIED",
    "NO_MODEL",
    "MODEL_FAILED",
    "UNSUPPORTED"
  ];
  var SERVICE_STATUS_VALUES = ["stopped", "starting", "ready", "failed"];
  var hostRequestErrorCodeSet = new Set(HOST_REQUEST_ERROR_CODES);
  var isHostRequestErrorCode = (value) => hostRequestErrorCodeSet.has(value);
  var resolveHostRequestErrorCode = (value) => value && isHostRequestErrorCode(value) ? value : "HOST_REJECTED";
  var isJsonValue = (value) => {
    if (value === void 0)
      return false;
    if (value === null || value === true || value === false)
      return true;
    if (String(value) === value)
      return true;
    if (Number(value) === value)
      return Number.isFinite(value);
    if (Array.isArray(value))
      return value.every(isJsonValue);
    if (Object(value) === value)
      return Object.values(value).every(isJsonValue);
    return false;
  };
  var isAttachData = (value) => isJsonValue(value) && JSON.stringify(value).length <= GUEST_ATTACH_DATA_MAX;
  var clampBranch = (value) => value?.trim().slice(0, GUEST_ATTACH_BRANCH_MAX) ?? "";
  var clampAttachRequest = (request) => {
    const id = request.id.trim().slice(0, GUEST_ATTACH_ID_MAX);
    const title = request.title.trim().slice(0, GUEST_ATTACH_TITLE_MAX);
    const url = request.url.trim().slice(0, GUEST_ATTACH_URL_MAX);
    const text2 = request.text?.trim().slice(0, GUEST_ATTACH_TEXT_MAX);
    const author = request.author?.trim().slice(0, GUEST_ATTACH_AUTHOR_MAX);
    const kind = request.kind === "pull" ? "pull" : "issue";
    const next = {
      providerId: request.providerId.trim(),
      id,
      title: title || id,
      url,
      kind
    };
    if (text2) {
      next.text = text2;
    }
    if (author) {
      next.author = author;
    }
    if (kind === "pull") {
      const head = clampBranch(request.branches?.head);
      const base2 = clampBranch(request.branches?.base);
      if (head && base2) {
        next.branches = { head, base: base2 };
      }
    }
    if (isAttachData(request.data)) {
      next.data = request.data;
    }
    return next;
  };
  var clampStartSessionRequest = (request) => {
    const next = clampAttachRequest(request);
    if (request.projectId)
      next.projectId = request.projectId;
    if (request.navigation)
      next.navigation = request.navigation;
    if (request.worktree) {
      next.worktree = request.worktree;
    }
    return next;
  };
  var clampPromptRequest = (request) => {
    const next = {
      text: request.text.trim().slice(0, GUEST_COMPOSE_TEXT_MAX)
    };
    if (request.send) {
      next.send = true;
    }
    return next;
  };
  var clampBadgeCount = (count) => {
    if (count === null || !Number.isFinite(count))
      return null;
    return Math.min(GUEST_BADGE_MAX, Math.max(0, Math.round(count)));
  };
  var clampFrameHeight = (height) => {
    if (!Number.isFinite(height))
      return 0;
    return Math.min(GUEST_FRAME_HEIGHT_MAX, Math.max(0, Math.ceil(height)));
  };
  var isGuestFilePath = (value) => value.length > 0 && value.length <= GUEST_FILE_PATH_MAX && !value.includes("\0") && !value.includes("\\");
  var isGuestRequestPath = (value) => {
    if (!value.startsWith("/") || value.includes("\0") || value.includes("\\") || value.includes("://")) {
      return false;
    }
    if (value.length > GUEST_REQUEST_PATH_MAX) {
      return false;
    }
    const segments = value.split("/");
    return !segments.some((segment) => segment === "." || segment === "..");
  };
  var serviceStatusSet = new Set(SERVICE_STATUS_VALUES);
  var isServiceStatusResult = (value) => Boolean(value && "status" in value && serviceStatusSet.has(String(value.status)) && !("body" in value));
  var isGuestRequestResult = (value) => Boolean(value && "status" in value && "body" in value && Number.isInteger(value.status));
  var isFileReadResult = (value) => Boolean(value && "content" in value && String(value.content) === value.content);
  var isFileWriteResult = (value) => Boolean(value && "written" in value && value.written === true);
  var isFileListResult = (value) => Boolean(value && "entries" in value && Array.isArray(value.entries));
  var fileStatKindSet = new Set(GUEST_FILE_STAT_KINDS);
  var isFileStatResult = (value) => Boolean(value && "kind" in value && "size" in value && fileStatKindSet.has(String(value.kind)) && Number.isFinite(value.size));
  var isGenerateResult = (value) => Boolean(value && "text" in value && String(value.text) === value.text && !("status" in value));
  var HOST_PUSH_TYPES = /* @__PURE__ */ new Set([
    "workspace",
    "shells",
    "ready",
    "directory",
    "session",
    "connection",
    "settings",
    "session-lifecycle",
    "item",
    "resolve",
    "action",
    "service-event",
    "status-control-event",
    "popover-closed",
    "file-open",
    "file-snapshot",
    "file-saved",
    "generate-late"
  ]);
  var asWireRecord = (data) => Object(data) === data ? data : null;
  var isNonEmptyString = (value) => String(value) === value && value.length > 0;
  var readResultMessage = (wire) => {
    if (!isNonEmptyString(wire.id))
      return null;
    if (wire.ok === true) {
      const message = {
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "result",
        id: wire.id,
        ok: true
      };
      if (Object(wire.payload) === wire.payload) {
        message.payload = wire.payload;
      }
      return message;
    }
    if (wire.ok === false && isNonEmptyString(wire.error)) {
      return {
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "result",
        id: wire.id,
        ok: false,
        error: wire.error,
        code: resolveHostRequestErrorCode(isNonEmptyString(wire.code) ? wire.code : void 0)
      };
    }
    return null;
  };
  var readHostMessage = (data) => {
    const wire = asWireRecord(data);
    if (!wire || wire.channel !== OPENCHAMBER_SDK_CHANNEL || wire.v !== OPENCHAMBER_SDK_API_VERSION)
      return null;
    if (wire.type === "result")
      return readResultMessage(wire);
    if (!HOST_PUSH_TYPES.has(String(wire.type)) || Object(wire.payload) !== wire.payload)
      return null;
    return wire;
  };

  // node_modules/@openchamber/sdk/dist/host.js
  var isKeyEvent = (event) => "key" in event && "metaKey" in event && "ctrlKey" in event;
  var isSaveShortcut = (event) => (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "s";
  var HostRequestError = class extends Error {
    code;
    constructor(code2, message) {
      super(message);
      this.name = "HostRequestError";
      this.code = code2;
    }
  };
  var rejectBadPath = () => Promise.reject(new HostRequestError("BAD_PATH", 'Request path must start with "/" and stay on the declared origin.'));
  var rejectBadFilePath = () => Promise.reject(new HostRequestError("BAD_PATH", `File path must be 1 to ${GUEST_FILE_PATH_MAX} characters without NUL or backslash.`));
  var deviceStorageScope = (options) => {
    if (options === void 0)
      return void 0;
    if (Object(options) !== options || Array.isArray(options) || options.scope !== void 0 && options.scope !== "instance" && options.scope !== "device") {
      throw new HostRequestError("HOST_REJECTED", 'Storage scope must be "instance" or "device".');
    }
    return options.scope === "device" ? "device" : void 0;
  };
  var nextId = (n) => {
    n.value += 1;
    return `oc-${n.value}`;
  };
  var connectHost = (options = {}) => {
    const target = options.target ?? ("window" in globalThis ? window : null);
    if (!target) {
      throw new HostRequestError("HOST_UNAVAILABLE", "No window. connectHost runs in a browser frame.");
    }
    const acceptSource = options.acceptSource ?? ((source) => source === target.parent);
    const requestTimeoutMs = options.requestTimeoutMs ?? GUEST_REQUEST_TIMEOUT_MS;
    const readyListeners = /* @__PURE__ */ new Set();
    const directoryListeners = /* @__PURE__ */ new Set();
    const sessionListeners = /* @__PURE__ */ new Set();
    const lifecycleListeners = /* @__PURE__ */ new Set();
    const connectionListeners = /* @__PURE__ */ new Set();
    const settingsListeners = /* @__PURE__ */ new Set();
    const itemListeners = /* @__PURE__ */ new Set();
    const blockListeners = /* @__PURE__ */ new Set();
    const serviceEventListeners = /* @__PURE__ */ new Set();
    const statusControlListeners = /* @__PURE__ */ new Set();
    const popoverClosedListeners = /* @__PURE__ */ new Set();
    const lateGenerateListeners = /* @__PURE__ */ new Set();
    const unclaimedLateGenerate = [];
    let resolveHandler = null;
    let actionHandler = null;
    const fileOpenListeners = /* @__PURE__ */ new Set();
    const fileSavedListeners = /* @__PURE__ */ new Set();
    let fileSnapshotHandler = null;
    let lastFile = null;
    let saveShortcutInstalled = false;
    const pending = /* @__PURE__ */ new Map();
    const workspaceListeners = /* @__PURE__ */ new Map();
    const shellsListeners = /* @__PURE__ */ new Map();
    let disposed = false;
    const ids = { value: 0 };
    let lastReady = null;
    let lastLifecycle = null;
    let popoverPointerActive = false;
    let popoverFocusActive = false;
    let popoverActivityReported = null;
    const lifecycleFromSession = (session) => {
      if (!session)
        return null;
      return {
        sessionId: session.id,
        phase: session.busy ? "started" : "completed"
      };
    };
    const post = (message) => {
      target.parent.postMessage(message, "*");
    };
    const listenForLateGenerate = () => {
      if (disposed || target.parent === target || lateGenerateListeners.size === 0 || lastReady?.features?.lateGenerateResults !== true)
        return;
      post({ channel: OPENCHAMBER_SDK_CHANNEL, v: OPENCHAMBER_SDK_API_VERSION, type: "generate-late-listen" });
    };
    const emit = (listeners, value) => {
      for (const listener of listeners) {
        try {
          listener(value);
        } catch (error2) {
          console.error(error2);
        }
      }
    };
    const onMessage = (event) => {
      if (!(event instanceof MessageEvent))
        return;
      if (!acceptSource(event.source))
        return;
      const message = readHostMessage(event.data);
      if (!message)
        return;
      if (message.type === "workspace") {
        const listener = workspaceListeners.get(message.payload.subscriptionId);
        if (listener)
          emit([listener], message.payload.snapshot);
        return;
      }
      if (message.type === "shells") {
        const listener = shellsListeners.get(message.payload.subscriptionId);
        if (listener)
          emit([listener], message.payload.snapshot);
        return;
      }
      if (message.type === "ready") {
        lastReady = message.payload;
        lastLifecycle = lifecycleFromSession(message.payload.session);
        emit(readyListeners, message.payload);
        emit(directoryListeners, message.payload.directory);
        emit(sessionListeners, message.payload.session);
        if (lastLifecycle) {
          emit(lifecycleListeners, lastLifecycle);
        }
        emit(connectionListeners, message.payload.connection);
        emit(settingsListeners, message.payload.settings);
        emit(itemListeners, message.payload.item);
        if (message.payload.block)
          emit(blockListeners, message.payload.block);
        listenForLateGenerate();
        return;
      }
      if (message.type === "service-event") {
        emit(serviceEventListeners, message.payload);
        return;
      }
      if (message.type === "generate-late") {
        if (lateGenerateListeners.size === 0)
          unclaimedLateGenerate.push(message.payload);
        else
          emit(lateGenerateListeners, message.payload);
        return;
      }
      if (message.type === "directory") {
        if (lastReady) {
          lastReady = { ...lastReady, directory: message.payload.directory };
        }
        emit(directoryListeners, message.payload.directory);
        return;
      }
      if (message.type === "session") {
        if (lastReady) {
          lastReady = { ...lastReady, session: message.payload.session };
        }
        if (!message.payload.session) {
          lastLifecycle = null;
        } else if (lastLifecycle?.sessionId !== message.payload.session.id) {
          lastLifecycle = lifecycleFromSession(message.payload.session);
        }
        emit(sessionListeners, message.payload.session);
        return;
      }
      if (message.type === "session-lifecycle") {
        lastLifecycle = message.payload;
        emit(lifecycleListeners, message.payload);
        return;
      }
      if (message.type === "connection") {
        if (lastReady) {
          lastReady = { ...lastReady, connection: message.payload.connection };
        }
        emit(connectionListeners, message.payload.connection);
        return;
      }
      if (message.type === "settings") {
        if (lastReady) {
          lastReady = { ...lastReady, settings: message.payload.settings };
        }
        emit(settingsListeners, message.payload.settings);
        return;
      }
      if (message.type === "item") {
        if (lastReady) {
          lastReady = { ...lastReady, item: message.payload.item };
        }
        emit(itemListeners, message.payload.item);
        return;
      }
      if (message.type === "status-control-event") {
        emit(statusControlListeners, message.payload);
        return;
      }
      if (message.type === "popover-closed") {
        emit(popoverClosedListeners, message.payload);
        return;
      }
      if (message.type === "action") {
        const answer = (payload) => {
          if (!disposed)
            post({
              channel: OPENCHAMBER_SDK_CHANNEL,
              v: OPENCHAMBER_SDK_API_VERSION,
              type: "action-result",
              id: message.id,
              payload
            });
        };
        const handler = actionHandler;
        if (!handler) {
          answer({ ok: false, error: "This extension does not handle background actions." });
          return;
        }
        Promise.resolve().then(() => handler(message.payload)).then(() => answer({ ok: true }), (error2) => {
          const text2 = (error2 instanceof Error ? error2.message : String(error2)).trim();
          answer({ ok: false, error: (text2 || "Action failed.").slice(0, GUEST_RESOLVE_ERROR_MAX) });
        });
        return;
      }
      if (message.type === "file-open") {
        const next = message.payload;
        if (lastFile && sameFileEditorDocument(lastFile, next))
          return;
        lastFile = next;
        emit(fileOpenListeners, message.payload);
        return;
      }
      if (message.type === "file-saved") {
        emit(fileSavedListeners, message.payload.version);
        return;
      }
      if (message.type === "file-snapshot") {
        const answer = (payload) => {
          if (!disposed)
            post({
              channel: OPENCHAMBER_SDK_CHANNEL,
              v: OPENCHAMBER_SDK_API_VERSION,
              type: "file-snapshot-result",
              id: message.id,
              payload
            });
        };
        const fail = (text2) => answer({ error: (text2.trim() || "Could not read the edited file.").slice(0, GUEST_RESOLVE_ERROR_MAX) });
        const handler = fileSnapshotHandler;
        if (!handler) {
          fail("This extension does not edit files.");
          return;
        }
        Promise.resolve().then(() => handler(message.payload.purpose)).then((snapshot) => {
          if (fileEditorPayloadSize(snapshot) > GUEST_FILE_EDITOR_CONTENT_MAX) {
            fail(`The file is over ${GUEST_FILE_EDITOR_CONTENT_MAX} ${"bytes" in snapshot ? "bytes" : "characters"}.`);
            return;
          }
          if (snapshot.version.length > GUEST_FILE_EDITOR_VERSION_MAX) {
            fail(`The snapshot version is over ${GUEST_FILE_EDITOR_VERSION_MAX} characters.`);
            return;
          }
          answer({ snapshot: "bytes" in snapshot ? { bytes: snapshot.bytes, version: snapshot.version } : { content: snapshot.content, version: snapshot.version } });
        }, (error2) => fail(error2 instanceof Error ? error2.message : String(error2)));
        return;
      }
      if (message.type === "resolve") {
        const answer = (payload) => {
          post({
            channel: OPENCHAMBER_SDK_CHANNEL,
            v: OPENCHAMBER_SDK_API_VERSION,
            type: "resolve-result",
            id: message.id,
            payload
          });
        };
        const handler = resolveHandler;
        if (!handler) {
          answer({ error: "This extension does not resolve commands." });
          return;
        }
        Promise.resolve().then(() => handler(message.payload)).then((item) => answer({ item: item ? clampAttachRequest(item) : null }), (error2) => {
          const text2 = (error2 instanceof Error ? error2.message : String(error2)).trim();
          answer({ error: (text2 || "Command failed.").slice(0, GUEST_RESOLVE_ERROR_MAX) });
        });
        return;
      }
      const waiter = pending.get(message.id);
      if (!waiter)
        return;
      clearTimeout(waiter.timer);
      pending.delete(message.id);
      if (message.ok) {
        waiter.resolve(message.payload);
        return;
      }
      waiter.reject(new HostRequestError(message.code, message.error));
    };
    target.addEventListener("message", onMessage);
    post({
      channel: OPENCHAMBER_SDK_CHANNEL,
      v: OPENCHAMBER_SDK_API_VERSION,
      type: "hello"
    });
    const send = (message, timeoutMs = requestTimeoutMs) => {
      if (disposed || target.parent === target) {
        return Promise.reject(new HostRequestError("HOST_UNAVAILABLE", "No host frame. This page is not in an iframe."));
      }
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(message.id);
          reject(new HostRequestError("HOST_TIMEOUT", "Host did not answer in time."));
        }, timeoutMs);
        pending.set(message.id, { resolve, reject, timer });
        post(message);
      });
    };
    const request = (message) => send(message).then(() => void 0);
    const envelope = { channel: OPENCHAMBER_SDK_CHANNEL, v: OPENCHAMBER_SDK_API_VERSION };
    const notify = (message) => {
      if (!disposed && target.parent !== target)
        post(message);
    };
    const requestFileSave = () => notify({ ...envelope, type: "file-save" });
    const onSaveShortcut = (event) => {
      if (!isKeyEvent(event) || !isSaveShortcut(event))
        return;
      event.preventDefault();
      requestFileSave();
    };
    const onPopoverEscape = (event) => {
      if (!isKeyEvent(event) || event.key !== "Escape" || lastReady?.surface !== "popover" || !lastReady.popover)
        return;
      event.preventDefault();
      void closePopover(lastReady.popover.id, "escape").catch(() => void 0);
    };
    const reportPopoverActivity = () => {
      const popover = lastReady?.surface === "popover" ? lastReady.popover : void 0;
      if (!popover)
        return;
      const active = popoverPointerActive || popoverFocusActive;
      if (popoverActivityReported === active)
        return;
      popoverActivityReported = active;
      void setPopoverAnchorActive(popover.id, active).catch(() => void 0);
    };
    const onPopoverPointerOver = () => {
      if (lastReady?.surface !== "popover" || popoverPointerActive)
        return;
      popoverPointerActive = true;
      reportPopoverActivity();
    };
    const onPopoverPointerOut = (event) => {
      if (lastReady?.surface !== "popover" || event.relatedTarget !== null || !popoverPointerActive)
        return;
      popoverPointerActive = false;
      reportPopoverActivity();
    };
    const onPopoverFocus = () => {
      if (lastReady?.surface !== "popover" || popoverFocusActive)
        return;
      popoverFocusActive = true;
      reportPopoverActivity();
    };
    const onPopoverBlur = () => {
      if (lastReady?.surface !== "popover" || !popoverFocusActive)
        return;
      popoverFocusActive = false;
      reportPopoverActivity();
    };
    const requireIdentity = (value, maximum = 1024) => {
      if (!value.trim() || value.length > maximum)
        throw new HostRequestError("HOST_REJECTED", `Identity must contain 1 to ${maximum} characters.`);
    };
    const readWorkspace = async (query) => {
      if (query.kind !== "projects")
        requireIdentity(query.projectId);
      const result = await send({ ...envelope, type: "workspace-read", id: nextId(ids), payload: query });
      if (!result || !("kind" in result) || !("state" in result) || result.kind !== query.kind) {
        throw new HostRequestError("HOST_REJECTED", "Host did not return workspace data.");
      }
      return result;
    };
    const subscribeWorkspace = async (query, listener) => {
      if (query.kind !== "projects")
        requireIdentity(query.projectId);
      const subscriptionId = nextId(ids);
      workspaceListeners.set(subscriptionId, listener);
      try {
        await request({ ...envelope, type: "workspace-subscribe", id: nextId(ids), payload: { subscriptionId, query } });
      } catch (error2) {
        workspaceListeners.delete(subscriptionId);
        if (!disposed)
          post({ ...envelope, type: "workspace-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        throw error2;
      }
      return () => {
        if (!workspaceListeners.delete(subscriptionId) || disposed)
          return;
        post({ ...envelope, type: "workspace-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
      };
    };
    const subscribeShells = async (scope, listener) => {
      if (scope.kind === "session")
        requireIdentity(scope.sessionId);
      if (scope.kind === "project")
        requireIdentity(scope.projectId);
      const subscriptionId = nextId(ids);
      shellsListeners.set(subscriptionId, listener);
      try {
        await request({ ...envelope, type: "shells-subscribe", id: nextId(ids), payload: { subscriptionId, scope } });
      } catch (error2) {
        shellsListeners.delete(subscriptionId);
        if (!disposed)
          post({ ...envelope, type: "shells-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        throw error2;
      }
      return () => {
        if (!shellsListeners.delete(subscriptionId) || disposed)
          return;
        post({ ...envelope, type: "shells-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
      };
    };
    const storage = async (payload) => {
      if ("key" in payload && (payload.key.length === 0 || payload.key.length > GUEST_STORAGE_KEY_MAX)) {
        throw new HostRequestError("HOST_REJECTED", "Storage key must contain 1 to 128 characters.");
      }
      if (payload.op === "set" && !isJsonValue(payload.value)) {
        throw new HostRequestError("HOST_REJECTED", "Storage values must be JSON.");
      }
      if (payload.op === "set" && new TextEncoder().encode(JSON.stringify(payload.value)).length > GUEST_STORAGE_VALUE_BYTES) {
        throw new HostRequestError("HOST_REJECTED", "Storage value exceeds 64 KiB.");
      }
      if (payload.scope === "device" && lastReady?.features?.deviceStorage !== true) {
        throw new HostRequestError("UNSUPPORTED", "This host does not support device storage.");
      }
      const result = await send({ ...envelope, type: "storage", id: nextId(ids), payload });
      if (!result || !("storage" in result) || result.op !== payload.op)
        throw new HostRequestError("HOST_REJECTED", "Host did not return storage data.");
      return result;
    };
    const closePopover = (id, reason) => lastReady?.features?.popovers !== true && !(lastReady?.surface === "popover" && lastReady.popover?.id === id) ? Promise.reject(new HostRequestError("UNSUPPORTED", "This host does not support popovers.")) : request({ ...envelope, type: "popover-close", id: nextId(ids), payload: reason ? { id, reason } : { id } });
    const setPopoverAnchorActive = (id, active) => lastReady?.features?.popovers !== true && !(lastReady?.surface === "popover" && lastReady.popover?.id === id) ? Promise.reject(new HostRequestError("UNSUPPORTED", "This host does not support popovers.")) : request({ ...envelope, type: "popover-anchor", id: nextId(ids), payload: { id, active } });
    target.addEventListener("keydown", onPopoverEscape, true);
    target.addEventListener("pointerover", onPopoverPointerOver);
    target.addEventListener("pointermove", onPopoverPointerOver);
    target.addEventListener("pointerout", onPopoverPointerOut);
    target.addEventListener("focus", onPopoverFocus);
    target.addEventListener("blur", onPopoverBlur);
    return {
      onAction: (handler) => {
        actionHandler = handler;
        return () => {
          if (actionHandler === handler)
            actionHandler = null;
        };
      },
      listProjects: async () => {
        const result = await readWorkspace({ kind: "projects" });
        if (result.kind !== "projects")
          throw new HostRequestError("HOST_REJECTED", "Expected projects.");
        return result;
      },
      listWorktrees: async (projectId) => {
        const result = await readWorkspace({ kind: "worktrees", projectId });
        if (result.kind !== "worktrees")
          throw new HostRequestError("HOST_REJECTED", "Expected worktrees.");
        return result;
      },
      listSessions: async (projectId) => {
        const result = await readWorkspace({ kind: "sessions", projectId });
        if (result.kind !== "sessions")
          throw new HostRequestError("HOST_REJECTED", "Expected sessions.");
        return result;
      },
      onProjects: (listener) => subscribeWorkspace({ kind: "projects" }, (snapshot) => {
        if (snapshot.kind === "projects")
          listener(snapshot);
      }),
      onWorktrees: (projectId, listener) => subscribeWorkspace({ kind: "worktrees", projectId }, (snapshot) => {
        if (snapshot.kind === "worktrees")
          listener(snapshot);
      }),
      onSessions: (projectId, listener) => subscribeWorkspace({ kind: "sessions", projectId }, (snapshot) => {
        if (snapshot.kind === "sessions")
          listener(snapshot);
      }),
      onRunningShells: (scope, listener) => subscribeShells(scope, listener),
      readShellOutput: async (shellId, options2) => {
        requireIdentity(shellId, GUEST_SHELL_ID_MAX);
        const cursor = options2?.cursor;
        if (cursor !== void 0 && (!Number.isInteger(cursor) || cursor < 0)) {
          throw new HostRequestError("HOST_REJECTED", "Shell output cursor must be a non-negative integer.");
        }
        const tailBytes = options2?.tailBytes;
        if (tailBytes !== void 0 && (!Number.isInteger(tailBytes) || tailBytes < 1 || tailBytes > GUEST_SHELL_OUTPUT_TAIL_MAX)) {
          throw new HostRequestError("HOST_REJECTED", `Shell output tailBytes must be an integer between 1 and ${GUEST_SHELL_OUTPUT_TAIL_MAX}.`);
        }
        const result = await send({ ...envelope, type: "shell-output", id: nextId(ids), payload: { shellId, cursor, tailBytes } });
        const output = result;
        if (!output || typeof output.output !== "string" || !Number.isFinite(output.cursor)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return shell output.");
        }
        return output;
      },
      stopShell: async (shellId) => {
        requireIdentity(shellId, GUEST_SHELL_ID_MAX);
        const result = await send({ ...envelope, type: "shell-stop", id: nextId(ids), payload: { shellId } });
        if (result?.stopped !== true)
          throw new HostRequestError("HOST_REJECTED", "Host did not stop the shell.");
        return { stopped: true };
      },
      openSession: async (sessionId) => {
        requireIdentity(sessionId);
        await request({ ...envelope, type: "open-session", id: nextId(ids), payload: { sessionId } });
      },
      storage: {
        get: async (key, options2) => {
          const scope = deviceStorageScope(options2);
          const payload = { op: "get", key };
          if (scope)
            payload.scope = scope;
          const result = await storage(payload);
          return result.op === "get" && result.found ? result.value : void 0;
        },
        set: async (key, value, options2) => {
          const scope = deviceStorageScope(options2);
          const payload = { op: "set", key, value };
          if (scope)
            payload.scope = scope;
          await storage(payload);
        },
        delete: async (key, options2) => {
          const scope = deviceStorageScope(options2);
          const payload = { op: "delete", key };
          if (scope)
            payload.scope = scope;
          await storage(payload);
        },
        keys: async (options2) => {
          const scope = deviceStorageScope(options2);
          const payload = { op: "keys" };
          if (scope)
            payload.scope = scope;
          const result = await storage(payload);
          if (result.op !== "keys")
            throw new HostRequestError("HOST_REJECTED", "Expected storage keys.");
          return result.keys;
        }
      },
      onReady: (listener) => {
        readyListeners.add(listener);
        if (lastReady)
          listener(lastReady);
        return () => {
          readyListeners.delete(listener);
        };
      },
      onDirectory: (listener) => {
        directoryListeners.add(listener);
        if (lastReady)
          listener(lastReady.directory);
        return () => {
          directoryListeners.delete(listener);
        };
      },
      onSession: (listener) => {
        sessionListeners.add(listener);
        if (lastReady)
          listener(lastReady.session);
        return () => {
          sessionListeners.delete(listener);
        };
      },
      onSessionLifecycle: (listener) => {
        lifecycleListeners.add(listener);
        if (lastLifecycle)
          listener(lastLifecycle);
        return () => {
          lifecycleListeners.delete(listener);
        };
      },
      onConnection: (listener) => {
        connectionListeners.add(listener);
        if (lastReady)
          listener(lastReady.connection);
        return () => {
          connectionListeners.delete(listener);
        };
      },
      onSettings: (listener) => {
        settingsListeners.add(listener);
        if (lastReady)
          listener(lastReady.settings);
        return () => {
          settingsListeners.delete(listener);
        };
      },
      onItem: (listener) => {
        itemListeners.add(listener);
        if (lastReady)
          listener(lastReady.item);
        return () => {
          itemListeners.delete(listener);
        };
      },
      onBlock: (listener) => {
        blockListeners.add(listener);
        if (lastReady?.block)
          listener(lastReady.block);
        return () => {
          blockListeners.delete(listener);
        };
      },
      onServiceEvent: (listener) => {
        serviceEventListeners.add(listener);
        return () => {
          serviceEventListeners.delete(listener);
        };
      },
      onStatusControl: (listener) => {
        statusControlListeners.add(listener);
        return () => {
          statusControlListeners.delete(listener);
        };
      },
      onPopoverClosed: (listener) => {
        popoverClosedListeners.add(listener);
        return () => {
          popoverClosedListeners.delete(listener);
        };
      },
      setStatusControls: (controls) => {
        if (lastReady?.features?.statusControls !== true) {
          return Promise.reject(new HostRequestError("UNSUPPORTED", "This host does not support status controls."));
        }
        if (!isGuestStatusControls(controls)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", "Status controls must have unique bounded ids and valid selected options."));
        }
        return request({ ...envelope, type: "status-controls", id: nextId(ids), payload: { controls } });
      },
      openPopover: (payload) => {
        if (lastReady?.features?.popovers !== true) {
          return Promise.reject(new HostRequestError("UNSUPPORTED", "This host does not support popovers."));
        }
        if (!isGuestPopoverRequest(payload)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", "Popover requests need bounded geometry and JSON data."));
        }
        return request({ ...envelope, type: "popover-open", id: nextId(ids), payload });
      },
      closePopover,
      setPopoverAnchorActive,
      onResolve: (handler) => {
        resolveHandler = handler;
        return () => {
          if (resolveHandler === handler)
            resolveHandler = null;
        };
      },
      toast: (payload) => {
        const message = payload.message.trim();
        if (!message || message.length > GUEST_TOAST_MAX) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", `Toast message must contain 1 to ${GUEST_TOAST_MAX} characters.`));
        }
        if (payload.copy && payload.copy !== true && (!payload.copy.text.length || payload.copy.text.length > GUEST_CLIPBOARD_TEXT_MAX)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", `Toast copy text must contain 1 to ${GUEST_CLIPBOARD_TEXT_MAX} characters.`));
        }
        return request({
          channel: OPENCHAMBER_SDK_CHANNEL,
          v: OPENCHAMBER_SDK_API_VERSION,
          type: "toast",
          id: nextId(ids),
          payload: { ...payload, message }
        });
      },
      openUrl: (url) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "open-url",
        id: nextId(ids),
        payload: { url }
      }),
      openCommit: (sha) => isGuestCommitSha(sha) ? request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "open-commit",
        id: nextId(ids),
        payload: { sha }
      }) : Promise.reject(new HostRequestError("HOST_REJECTED", "Commit id must be 7 to 64 hex characters.")),
      answerBlock: (text2) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "block-answer",
        id: nextId(ids),
        payload: { text: text2.trim().slice(0, GUEST_BLOCK_ANSWER_MAX) }
      }),
      openSurface: (surfaceId) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "open-surface",
        id: nextId(ids),
        payload: { surfaceId }
      }),
      writeClipboard: (text2) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "clipboard-write",
        id: nextId(ids),
        payload: { text: text2 }
      }),
      compose: (payload) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "compose",
        id: nextId(ids),
        payload
      }),
      attach: (payload) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "attach",
        id: nextId(ids),
        payload: clampAttachRequest(payload)
      }),
      startSession: async (payload) => {
        if (payload.projectId !== void 0)
          requireIdentity(payload.projectId);
        const worktree = payload.worktree;
        if (worktree && worktree !== true) {
          if (worktree.kind === "existing")
            requireIdentity(worktree.directory);
          else {
            if (worktree.name !== void 0)
              requireIdentity(worktree.name, 200);
            if (worktree.baseBranch !== void 0)
              requireIdentity(worktree.baseBranch, 200);
          }
        }
        const result = await send({
          channel: OPENCHAMBER_SDK_CHANNEL,
          v: OPENCHAMBER_SDK_API_VERSION,
          type: "start-session",
          id: nextId(ids),
          payload: clampStartSessionRequest(payload)
        }, options.requestTimeoutMs ?? 18e4);
        if (!isStartSessionResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return a session.");
        }
        return result;
      },
      prompt: (payload) => send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "prompt",
        id: nextId(ids),
        payload: clampPromptRequest(payload)
      }).then((result) => {
        if (!isPromptResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return a prompt result.");
        }
        return result;
      }),
      sessionLink: (payload) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "session-link",
        id: nextId(ids),
        payload: clampAttachRequest(payload)
      }),
      close: () => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "close",
        id: nextId(ids)
      }),
      oauthStart: () => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "oauth-start",
        id: nextId(ids)
      }),
      oauthDisconnect: () => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "oauth-disconnect",
        id: nextId(ids)
      }),
      request: (payload) => (isGuestRequestPath(payload.path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "request",
        id: nextId(ids),
        payload
      }) : rejectBadPath()).then((result) => {
        if (!isGuestRequestResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host request result was empty.");
        }
        return result;
      }),
      serviceRequest: (payload) => (isGuestRequestPath(payload.path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "service-request",
        id: nextId(ids),
        payload
      }) : rejectBadPath()).then((result) => {
        if (!isGuestRequestResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host service request result was empty.");
        }
        return result;
      }),
      serviceStatus: () => send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "service-status",
        id: nextId(ids)
      }).then((result) => {
        if (!isServiceStatusResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return service status.");
        }
        return result;
      }),
      readFile: (path) => (isGuestFilePath(path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "file-read",
        id: nextId(ids),
        payload: { path }
      }) : rejectBadFilePath()).then((result) => {
        if (!isFileReadResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return file content.");
        }
        return result;
      }),
      writeFile: (path, content) => {
        if (!isGuestFilePath(path)) {
          return rejectBadFilePath();
        }
        if (content.length > GUEST_FILE_CONTENT_MAX) {
          return Promise.reject(new HostRequestError("FILE_TOO_LARGE", `Content is over ${GUEST_FILE_CONTENT_MAX} characters.`));
        }
        return send({
          channel: OPENCHAMBER_SDK_CHANNEL,
          v: OPENCHAMBER_SDK_API_VERSION,
          type: "file-write",
          id: nextId(ids),
          payload: { path, content }
        }).then((result) => {
          if (!isFileWriteResult(result)) {
            throw new HostRequestError("HOST_REJECTED", "Host did not confirm the write.");
          }
          return result;
        });
      },
      listDir: (path) => (isGuestFilePath(path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "file-list",
        id: nextId(ids),
        payload: { path }
      }) : rejectBadFilePath()).then((result) => {
        if (!isFileListResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return directory entries.");
        }
        return result;
      }),
      stat: (path) => (isGuestFilePath(path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "file-stat",
        id: nextId(ids),
        payload: { path }
      }) : rejectBadFilePath()).then((result) => {
        if (!isFileStatResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return file status.");
        }
        return result;
      }),
      generate: (input) => {
        const prompt = input.prompt.trim();
        const system = input.system?.trim();
        if (prompt.length === 0 || prompt.length > GUEST_GENERATE_PROMPT_MAX) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", `Prompt must be 1 to ${GUEST_GENERATE_PROMPT_MAX} characters.`));
        }
        if (system !== void 0 && (system.length === 0 || system.length > GUEST_GENERATE_SYSTEM_MAX)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", `System prompt must be 1 to ${GUEST_GENERATE_SYSTEM_MAX} characters.`));
        }
        const maxOutputTokens = input.maxOutputTokens === void 0 ? void 0 : Math.min(GUEST_GENERATE_OUTPUT_TOKENS_MAX, Math.max(1, Math.floor(input.maxOutputTokens)));
        if (maxOutputTokens !== void 0 && !Number.isFinite(maxOutputTokens)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", "maxOutputTokens must be a number."));
        }
        const payload = { prompt };
        if (system !== void 0)
          payload.system = system;
        if (maxOutputTokens !== void 0)
          payload.maxOutputTokens = maxOutputTokens;
        return send({
          channel: OPENCHAMBER_SDK_CHANNEL,
          v: OPENCHAMBER_SDK_API_VERSION,
          type: "generate",
          id: nextId(ids),
          payload
        }, options.requestTimeoutMs ?? GUEST_GENERATE_TIMEOUT_MS).then((result) => {
          if (!isGenerateResult(result)) {
            throw new HostRequestError("HOST_REJECTED", "Host did not return generated text.");
          }
          return result;
        });
      },
      onLateGenerateResult: (listener) => {
        lateGenerateListeners.add(listener);
        for (const result of unclaimedLateGenerate.splice(0))
          emit([listener], result);
        listenForLateGenerate();
        return () => {
          lateGenerateListeners.delete(listener);
        };
      },
      setBadge: (count) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "badge",
        id: nextId(ids),
        payload: { count: clampBadgeCount(count) }
      }),
      setHeight: (height) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "resize",
        id: nextId(ids),
        payload: { height: clampFrameHeight(height) }
      }),
      onFileOpen: (listener) => {
        fileOpenListeners.add(listener);
        if (!saveShortcutInstalled) {
          saveShortcutInstalled = true;
          target.addEventListener("keydown", onSaveShortcut, true);
        }
        if (lastFile)
          listener(lastFile);
        return () => {
          fileOpenListeners.delete(listener);
        };
      },
      onFileSnapshot: (handler) => {
        fileSnapshotHandler = handler;
        return () => {
          if (fileSnapshotHandler === handler)
            fileSnapshotHandler = null;
        };
      },
      onFileSaved: (listener) => {
        fileSavedListeners.add(listener);
        return () => {
          fileSavedListeners.delete(listener);
        };
      },
      reportFileChange: (change) => notify({ ...envelope, type: "file-change", payload: { dirty: change.dirty, edited: change.edited } }),
      requestFileSave,
      reportFileUnsupported: () => notify({ ...envelope, type: "file-unsupported" }),
      dispose: () => {
        for (const subscriptionId of workspaceListeners.keys()) {
          post({ ...envelope, type: "workspace-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        }
        workspaceListeners.clear();
        for (const subscriptionId of shellsListeners.keys()) {
          post({ ...envelope, type: "shells-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        }
        shellsListeners.clear();
        disposed = true;
        resolveHandler = null;
        actionHandler = null;
        fileSnapshotHandler = null;
        fileOpenListeners.clear();
        fileSavedListeners.clear();
        if (saveShortcutInstalled)
          target.removeEventListener("keydown", onSaveShortcut, true);
        target.removeEventListener("message", onMessage);
        target.removeEventListener("keydown", onPopoverEscape, true);
        target.removeEventListener("pointerover", onPopoverPointerOver);
        target.removeEventListener("pointermove", onPopoverPointerOver);
        target.removeEventListener("pointerout", onPopoverPointerOut);
        target.removeEventListener("focus", onPopoverFocus);
        target.removeEventListener("blur", onPopoverBlur);
        for (const waiter of pending.values()) {
          clearTimeout(waiter.timer);
          waiter.reject(new HostRequestError("HOST_UNAVAILABLE", "Host client was disposed."));
        }
        pending.clear();
        readyListeners.clear();
        directoryListeners.clear();
        sessionListeners.clear();
        lifecycleListeners.clear();
        connectionListeners.clear();
        settingsListeners.clear();
        itemListeners.clear();
        blockListeners.clear();
        serviceEventListeners.clear();
        statusControlListeners.clear();
        popoverClosedListeners.clear();
        lateGenerateListeners.clear();
        unclaimedLateGenerate.length = 0;
      }
    };
  };

  // node_modules/@openchamber/sdk/dist/service-providers.js
  var BROWSER_CONTROL_ACTIONS = [
    "browser.open",
    "browser.snapshot",
    "browser.click",
    "browser.type",
    "browser.select",
    "browser.scroll",
    "browser.back",
    "browser.forward",
    "browser.inspect",
    "browser.capture",
    "browser.resize",
    "browser.close"
  ];
  var BROWSER_PROVIDER_IDLE_MS = 10 * 6e4;
  var CONTROL_ACTIONS = new Set(BROWSER_CONTROL_ACTIONS);
  var SOURCE_CONTROL_PROVIDER_IDLE_MS = 10 * 6e4;
  var NOTIFICATIONS_PROVIDER_IDLE_MS = 10 * 6e4;
  var TRACKER_PROVIDER_IDLE_MS = 10 * 6e4;
  var QUOTA_PROVIDER_IDLE_MS = 10 * 6e4;

  // node_modules/@openchamber/sdk/dist/service-surface.js
  var SURFACE_CONTROLLERS = ["none", "agent", "user"];
  var CONTROLLERS = new Set(SURFACE_CONTROLLERS);

  // node_modules/mdurl/index.mjs
  var mdurl_exports = {};
  __export(mdurl_exports, {
    decode: () => decode_default,
    encode: () => encode_default,
    format: () => format,
    parse: () => parse_default
  });

  // node_modules/mdurl/lib/decode.mjs
  var decodeCache = {};
  function getDecodeCache(exclude) {
    let cache = decodeCache[exclude];
    if (cache) {
      return cache;
    }
    cache = decodeCache[exclude] = [];
    for (let i = 0; i < 128; i++) {
      const ch = String.fromCharCode(i);
      cache.push(ch);
    }
    for (let i = 0; i < exclude.length; i++) {
      const ch = exclude.charCodeAt(i);
      cache[ch] = "%" + ("0" + ch.toString(16).toUpperCase()).slice(-2);
    }
    return cache;
  }
  function decode(string, exclude) {
    if (typeof exclude !== "string") {
      exclude = decode.defaultChars;
    }
    const cache = getDecodeCache(exclude);
    return string.replace(/(%[a-f0-9]{2})+/gi, function(seq) {
      let result = "";
      for (let i = 0, l = seq.length; i < l; i += 3) {
        const b1 = parseInt(seq.slice(i + 1, i + 3), 16);
        if (b1 < 128) {
          result += cache[b1];
          continue;
        }
        if ((b1 & 224) === 192 && i + 3 < l) {
          const b2 = parseInt(seq.slice(i + 4, i + 6), 16);
          if ((b2 & 192) === 128) {
            const chr = b1 << 6 & 1984 | b2 & 63;
            if (chr < 128) {
              result += "\uFFFD\uFFFD";
            } else {
              result += String.fromCharCode(chr);
            }
            i += 3;
            continue;
          }
        }
        if ((b1 & 240) === 224 && i + 6 < l) {
          const b2 = parseInt(seq.slice(i + 4, i + 6), 16);
          const b3 = parseInt(seq.slice(i + 7, i + 9), 16);
          if ((b2 & 192) === 128 && (b3 & 192) === 128) {
            const chr = b1 << 12 & 61440 | b2 << 6 & 4032 | b3 & 63;
            if (chr < 2048 || chr >= 55296 && chr <= 57343) {
              result += "\uFFFD\uFFFD\uFFFD";
            } else {
              result += String.fromCharCode(chr);
            }
            i += 6;
            continue;
          }
        }
        if ((b1 & 248) === 240 && i + 9 < l) {
          const b2 = parseInt(seq.slice(i + 4, i + 6), 16);
          const b3 = parseInt(seq.slice(i + 7, i + 9), 16);
          const b4 = parseInt(seq.slice(i + 10, i + 12), 16);
          if ((b2 & 192) === 128 && (b3 & 192) === 128 && (b4 & 192) === 128) {
            let chr = b1 << 18 & 1835008 | b2 << 12 & 258048 | b3 << 6 & 4032 | b4 & 63;
            if (chr < 65536 || chr > 1114111) {
              result += "\uFFFD\uFFFD\uFFFD\uFFFD";
            } else {
              chr -= 65536;
              result += String.fromCharCode(55296 + (chr >> 10), 56320 + (chr & 1023));
            }
            i += 9;
            continue;
          }
        }
        result += "\uFFFD";
      }
      return result;
    });
  }
  decode.defaultChars = ";/?:@&=+$,#";
  decode.componentChars = "";
  var decode_default = decode;

  // node_modules/mdurl/lib/encode.mjs
  var encodeCache = {};
  function getEncodeCache(exclude) {
    let cache = encodeCache[exclude];
    if (cache) {
      return cache;
    }
    cache = encodeCache[exclude] = [];
    for (let i = 0; i < 128; i++) {
      const ch = String.fromCharCode(i);
      if (/^[0-9a-z]$/i.test(ch)) {
        cache.push(ch);
      } else {
        cache.push("%" + ("0" + i.toString(16).toUpperCase()).slice(-2));
      }
    }
    for (let i = 0; i < exclude.length; i++) {
      cache[exclude.charCodeAt(i)] = exclude[i];
    }
    return cache;
  }
  function encode(string, exclude, keepEscaped) {
    if (typeof exclude !== "string") {
      keepEscaped = exclude;
      exclude = encode.defaultChars;
    }
    if (typeof keepEscaped === "undefined") {
      keepEscaped = true;
    }
    const cache = getEncodeCache(exclude);
    let result = "";
    for (let i = 0, l = string.length; i < l; i++) {
      const code2 = string.charCodeAt(i);
      if (keepEscaped && code2 === 37 && i + 2 < l) {
        if (/^[0-9a-f]{2}$/i.test(string.slice(i + 1, i + 3))) {
          result += string.slice(i, i + 3);
          i += 2;
          continue;
        }
      }
      if (code2 < 128) {
        result += cache[code2];
        continue;
      }
      if (code2 >= 55296 && code2 <= 57343) {
        if (code2 >= 55296 && code2 <= 56319 && i + 1 < l) {
          const nextCode = string.charCodeAt(i + 1);
          if (nextCode >= 56320 && nextCode <= 57343) {
            result += encodeURIComponent(string[i] + string[i + 1]);
            i++;
            continue;
          }
        }
        result += "%EF%BF%BD";
        continue;
      }
      result += encodeURIComponent(string[i]);
    }
    return result;
  }
  encode.defaultChars = ";/?:@&=+$,-_.!~*'()#";
  encode.componentChars = "-_.!~*'()";
  var encode_default = encode;

  // node_modules/mdurl/lib/format.mjs
  function format(url) {
    let result = "";
    result += url.protocol || "";
    result += url.slashes ? "//" : "";
    result += url.auth ? url.auth + "@" : "";
    if (url.hostname && url.hostname.indexOf(":") !== -1) {
      result += "[" + url.hostname + "]";
    } else {
      result += url.hostname || "";
    }
    result += url.port ? ":" + url.port : "";
    result += url.pathname || "";
    result += url.search || "";
    result += url.hash || "";
    return result;
  }

  // node_modules/mdurl/lib/parse.mjs
  function Url() {
    this.protocol = null;
    this.slashes = null;
    this.auth = null;
    this.port = null;
    this.hostname = null;
    this.hash = null;
    this.search = null;
    this.pathname = null;
  }
  var protocolPattern = /^([a-z0-9.+-]+:)/i;
  var portPattern = /:[0-9]*$/;
  var simplePathPattern = /^(\/\/?(?!\/)[^\?\s]*)(\?[^\s]*)?$/;
  var delims = ["<", ">", '"', "`", " ", "\r", "\n", "	"];
  var unwise = ["{", "}", "|", "\\", "^", "`"].concat(delims);
  var autoEscape = ["'"].concat(unwise);
  var nonHostChars = ["%", "/", "?", ";", "#"].concat(autoEscape);
  var hostEndingChars = ["/", "?", "#"];
  var hostnameMaxLen = 255;
  var hostnamePartPattern = /^[+a-z0-9A-Z_-]{0,63}$/;
  var hostnamePartStart = /^([+a-z0-9A-Z_-]{0,63})(.*)$/;
  var hostlessProtocol = {
    javascript: true,
    "javascript:": true
  };
  var slashedProtocol = {
    http: true,
    https: true,
    ftp: true,
    gopher: true,
    file: true,
    "http:": true,
    "https:": true,
    "ftp:": true,
    "gopher:": true,
    "file:": true
  };
  function urlParse(url, slashesDenoteHost) {
    if (url && url instanceof Url) return url;
    const u = new Url();
    u.parse(url, slashesDenoteHost);
    return u;
  }
  Url.prototype.parse = function(url, slashesDenoteHost) {
    let lowerProto, hec, slashes;
    let rest = url;
    rest = rest.trim();
    if (!slashesDenoteHost && url.split("#").length === 1) {
      const simplePath = simplePathPattern.exec(rest);
      if (simplePath) {
        this.pathname = simplePath[1];
        if (simplePath[2]) {
          this.search = simplePath[2];
        }
        return this;
      }
    }
    let proto = protocolPattern.exec(rest);
    if (proto) {
      proto = proto[0];
      lowerProto = proto.toLowerCase();
      this.protocol = proto;
      rest = rest.substr(proto.length);
    }
    if (slashesDenoteHost || proto || rest.match(/^\/\/[^@\/]+@[^@\/]+/)) {
      slashes = rest.substr(0, 2) === "//";
      if (slashes && !(proto && hostlessProtocol[proto])) {
        rest = rest.substr(2);
        this.slashes = true;
      }
    }
    if (!hostlessProtocol[proto] && (slashes || proto && !slashedProtocol[proto])) {
      let hostEnd = -1;
      for (let i = 0; i < hostEndingChars.length; i++) {
        hec = rest.indexOf(hostEndingChars[i]);
        if (hec !== -1 && (hostEnd === -1 || hec < hostEnd)) {
          hostEnd = hec;
        }
      }
      let auth, atSign;
      if (hostEnd === -1) {
        atSign = rest.lastIndexOf("@");
      } else {
        atSign = rest.lastIndexOf("@", hostEnd);
      }
      if (atSign !== -1) {
        auth = rest.slice(0, atSign);
        rest = rest.slice(atSign + 1);
        this.auth = auth;
      }
      hostEnd = -1;
      for (let i = 0; i < nonHostChars.length; i++) {
        hec = rest.indexOf(nonHostChars[i]);
        if (hec !== -1 && (hostEnd === -1 || hec < hostEnd)) {
          hostEnd = hec;
        }
      }
      if (hostEnd === -1) {
        hostEnd = rest.length;
      }
      if (rest[hostEnd - 1] === ":") {
        hostEnd--;
      }
      const host2 = rest.slice(0, hostEnd);
      rest = rest.slice(hostEnd);
      this.parseHost(host2);
      this.hostname = this.hostname || "";
      const ipv6Hostname = this.hostname[0] === "[" && this.hostname[this.hostname.length - 1] === "]";
      if (!ipv6Hostname) {
        const hostparts = this.hostname.split(/\./);
        for (let i = 0, l = hostparts.length; i < l; i++) {
          const part = hostparts[i];
          if (!part) {
            continue;
          }
          if (!part.match(hostnamePartPattern)) {
            let newpart = "";
            for (let j = 0, k = part.length; j < k; j++) {
              if (part.charCodeAt(j) > 127) {
                newpart += "x";
              } else {
                newpart += part[j];
              }
            }
            if (!newpart.match(hostnamePartPattern)) {
              const validParts = hostparts.slice(0, i);
              const notHost = hostparts.slice(i + 1);
              const bit = part.match(hostnamePartStart);
              if (bit) {
                validParts.push(bit[1]);
                notHost.unshift(bit[2]);
              }
              if (notHost.length) {
                rest = notHost.join(".") + rest;
              }
              this.hostname = validParts.join(".");
              break;
            }
          }
        }
      }
      if (this.hostname.length > hostnameMaxLen) {
        this.hostname = "";
      }
      if (ipv6Hostname) {
        this.hostname = this.hostname.substr(1, this.hostname.length - 2);
      }
    }
    const hash = rest.indexOf("#");
    if (hash !== -1) {
      this.hash = rest.substr(hash);
      rest = rest.slice(0, hash);
    }
    const qm = rest.indexOf("?");
    if (qm !== -1) {
      this.search = rest.substr(qm);
      rest = rest.slice(0, qm);
    }
    if (rest) {
      this.pathname = rest;
    }
    if (slashedProtocol[lowerProto] && this.hostname && !this.pathname) {
      this.pathname = "";
    }
    return this;
  };
  Url.prototype.parseHost = function(host2) {
    let port = portPattern.exec(host2);
    if (port) {
      port = port[0];
      if (port !== ":") {
        this.port = port.substr(1);
      }
      host2 = host2.substr(0, host2.length - port.length);
    }
    if (host2) {
      this.hostname = host2;
    }
  };
  var parse_default = urlParse;

  // node_modules/uc.micro/build/index.mjs
  var build_exports = {};
  __export(build_exports, {
    Any: () => Any,
    Cc: () => Cc,
    Cf: () => Cf,
    P: () => P,
    S: () => S,
    Z: () => Z
  });
  var Any = /[\0-\uD7FF\uE000-\uFFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
  var Cc = /[\0-\x1F\x7F-\x9F]/;
  var Cf = /[\xAD\u0600-\u0605\u061C\u06DD\u070F\u0890\u0891\u08E2\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF\uFFF9-\uFFFB]|\uD804[\uDCBD\uDCCD]|\uD80D[\uDC30-\uDC3F]|\uD82F[\uDCA0-\uDCA3]|\uD834[\uDD73-\uDD7A]|\uDB40[\uDC01\uDC20-\uDC7F]/;
  var P = /[!-#%-\*,-\/:;\?@\[-\]_\{\}\xA1\xA7\xAB\xB6\xB7\xBB\xBF\u037E\u0387\u055A-\u055F\u0589\u058A\u05BE\u05C0\u05C3\u05C6\u05F3\u05F4\u0609\u060A\u060C\u060D\u061B\u061D-\u061F\u066A-\u066D\u06D4\u0700-\u070D\u07F7-\u07F9\u0830-\u083E\u085E\u0964\u0965\u0970\u09FD\u0A76\u0AF0\u0C77\u0C84\u0DF4\u0E4F\u0E5A\u0E5B\u0F04-\u0F12\u0F14\u0F3A-\u0F3D\u0F85\u0FD0-\u0FD4\u0FD9\u0FDA\u104A-\u104F\u10FB\u1360-\u1368\u1400\u166E\u169B\u169C\u16EB-\u16ED\u1735\u1736\u17D4-\u17D6\u17D8-\u17DA\u1800-\u180A\u1944\u1945\u1A1E\u1A1F\u1AA0-\u1AA6\u1AA8-\u1AAD\u1B4E\u1B4F\u1B5A-\u1B60\u1B7D-\u1B7F\u1BFC-\u1BFF\u1C3B-\u1C3F\u1C7E\u1C7F\u1CC0-\u1CC7\u1CD3\u2010-\u2027\u2030-\u2043\u2045-\u2051\u2053-\u205E\u207D\u207E\u208D\u208E\u2308-\u230B\u2329\u232A\u2768-\u2775\u27C5\u27C6\u27E6-\u27EF\u2983-\u2998\u29D8-\u29DB\u29FC\u29FD\u2CF9-\u2CFC\u2CFE\u2CFF\u2D70\u2E00-\u2E2E\u2E30-\u2E4F\u2E52-\u2E5D\u3001-\u3003\u3008-\u3011\u3014-\u301F\u3030\u303D\u30A0\u30FB\uA4FE\uA4FF\uA60D-\uA60F\uA673\uA67E\uA6F2-\uA6F7\uA874-\uA877\uA8CE\uA8CF\uA8F8-\uA8FA\uA8FC\uA92E\uA92F\uA95F\uA9C1-\uA9CD\uA9DE\uA9DF\uAA5C-\uAA5F\uAADE\uAADF\uAAF0\uAAF1\uABEB\uFD3E\uFD3F\uFE10-\uFE19\uFE30-\uFE52\uFE54-\uFE61\uFE63\uFE68\uFE6A\uFE6B\uFF01-\uFF03\uFF05-\uFF0A\uFF0C-\uFF0F\uFF1A\uFF1B\uFF1F\uFF20\uFF3B-\uFF3D\uFF3F\uFF5B\uFF5D\uFF5F-\uFF65]|\uD800[\uDD00-\uDD02\uDF9F\uDFD0]|\uD801\uDD6F|\uD802[\uDC57\uDD1F\uDD3F\uDE50-\uDE58\uDE7F\uDEF0-\uDEF6\uDF39-\uDF3F\uDF99-\uDF9C]|\uD803[\uDD6E\uDEAD\uDED0\uDF55-\uDF59\uDF86-\uDF89]|\uD804[\uDC47-\uDC4D\uDCBB\uDCBC\uDCBE-\uDCC1\uDD40-\uDD43\uDD74\uDD75\uDDC5-\uDDC8\uDDCD\uDDDB\uDDDD-\uDDDF\uDE38-\uDE3D\uDEA9\uDFD4\uDFD5\uDFD7\uDFD8]|\uD805[\uDC4B-\uDC4F\uDC5A\uDC5B\uDC5D\uDCC6\uDDC1-\uDDD7\uDE41-\uDE43\uDE60-\uDE6C\uDEB9\uDF3C-\uDF3E]|\uD806[\uDC3B\uDD44-\uDD46\uDDE2\uDE3F-\uDE46\uDE9A-\uDE9C\uDE9E-\uDEA2\uDF00-\uDF09\uDFE1]|\uD807[\uDC41-\uDC45\uDC70\uDC71\uDEF7\uDEF8\uDF43-\uDF4F\uDFFF]|\uD809[\uDC70-\uDC74]|\uD80B[\uDFF1\uDFF2]|\uD81A[\uDE6E\uDE6F\uDEF5\uDF37-\uDF3B\uDF44]|\uD81B[\uDD6D-\uDD6F\uDE97-\uDE9A\uDFE2]|\uD82F\uDC9F|\uD836[\uDE87-\uDE8B]|\uD839\uDDFF|\uD83A[\uDD5E\uDD5F]/;
  var S = /[\$\+<->\^`\|~\xA2-\xA6\xA8\xA9\xAC\xAE-\xB1\xB4\xB8\xD7\xF7\u02C2-\u02C5\u02D2-\u02DF\u02E5-\u02EB\u02ED\u02EF-\u02FF\u0375\u0384\u0385\u03F6\u0482\u058D-\u058F\u0606-\u0608\u060B\u060E\u060F\u06DE\u06E9\u06FD\u06FE\u07F6\u07FE\u07FF\u0888\u09F2\u09F3\u09FA\u09FB\u0AF1\u0B70\u0BF3-\u0BFA\u0C7F\u0D4F\u0D79\u0E3F\u0F01-\u0F03\u0F13\u0F15-\u0F17\u0F1A-\u0F1F\u0F34\u0F36\u0F38\u0FBE-\u0FC5\u0FC7-\u0FCC\u0FCE\u0FCF\u0FD5-\u0FD8\u109E\u109F\u1390-\u1399\u166D\u17DB\u1940\u19DE-\u19FF\u1B61-\u1B6A\u1B74-\u1B7C\u1FBD\u1FBF-\u1FC1\u1FCD-\u1FCF\u1FDD-\u1FDF\u1FED-\u1FEF\u1FFD\u1FFE\u2044\u2052\u207A-\u207C\u208A-\u208C\u20A0-\u20C1\u2100\u2101\u2103-\u2106\u2108\u2109\u2114\u2116-\u2118\u211E-\u2123\u2125\u2127\u2129\u212E\u213A\u213B\u2140-\u2144\u214A-\u214D\u214F\u218A\u218B\u2190-\u2307\u230C-\u2328\u232B-\u2429\u2440-\u244A\u249C-\u24E9\u2500-\u2767\u2794-\u27C4\u27C7-\u27E5\u27F0-\u2982\u2999-\u29D7\u29DC-\u29FB\u29FE-\u2B73\u2B76-\u2BFF\u2CE5-\u2CEA\u2E50\u2E51\u2E80-\u2E99\u2E9B-\u2EF3\u2F00-\u2FD5\u2FF0-\u2FFF\u3004\u3012\u3013\u3020\u3036\u3037\u303E\u303F\u309B\u309C\u3190\u3191\u3196-\u319F\u31C0-\u31E5\u31EF\u3200-\u321E\u322A-\u3247\u3250\u3260-\u327F\u328A-\u32B0\u32C0-\u33FF\u4DC0-\u4DFF\uA490-\uA4C6\uA700-\uA716\uA720\uA721\uA789\uA78A\uA828-\uA82B\uA836-\uA839\uAA77-\uAA79\uAB5B\uAB6A\uAB6B\uFB29\uFBB2-\uFBD2\uFD40-\uFD4F\uFD90\uFD91\uFDC8-\uFDCF\uFDFC-\uFDFF\uFE62\uFE64-\uFE66\uFE69\uFF04\uFF0B\uFF1C-\uFF1E\uFF3E\uFF40\uFF5C\uFF5E\uFFE0-\uFFE6\uFFE8-\uFFEE\uFFFC\uFFFD]|\uD800[\uDD37-\uDD3F\uDD79-\uDD89\uDD8C-\uDD8E\uDD90-\uDD9C\uDDA0\uDDD0-\uDDFC]|\uD802[\uDC77\uDC78\uDEC8]|\uD803[\uDD8E\uDD8F\uDED1-\uDED8]|\uD805\uDF3F|\uD807[\uDFD5-\uDFF1]|\uD81A[\uDF3C-\uDF3F\uDF45]|\uD82F\uDC9C|\uD833[\uDC00-\uDCEF\uDCFA-\uDCFC\uDD00-\uDEB3\uDEBA-\uDED0\uDEE0-\uDEF0\uDF50-\uDFC3]|\uD834[\uDC00-\uDCF5\uDD00-\uDD26\uDD29-\uDD64\uDD6A-\uDD6C\uDD83\uDD84\uDD8C-\uDDA9\uDDAE-\uDDEA\uDE00-\uDE41\uDE45\uDF00-\uDF56]|\uD835[\uDEC1\uDEDB\uDEFB\uDF15\uDF35\uDF4F\uDF6F\uDF89\uDFA9\uDFC3]|\uD836[\uDC00-\uDDFF\uDE37-\uDE3A\uDE6D-\uDE74\uDE76-\uDE83\uDE85\uDE86]|\uD838[\uDD4F\uDEFF]|\uD83B[\uDCAC\uDCB0\uDD2E\uDEF0\uDEF1]|\uD83C[\uDC00-\uDC2B\uDC30-\uDC93\uDCA0-\uDCAE\uDCB1-\uDCBF\uDCC1-\uDCCF\uDCD1-\uDCF5\uDD0D-\uDDAD\uDDE6-\uDE02\uDE10-\uDE3B\uDE40-\uDE48\uDE50\uDE51\uDE60-\uDE65\uDF00-\uDFFF]|\uD83D[\uDC00-\uDED8\uDEDC-\uDEEC\uDEF0-\uDEFC\uDF00-\uDFD9\uDFE0-\uDFEB\uDFF0]|\uD83E[\uDC00-\uDC0B\uDC10-\uDC47\uDC50-\uDC59\uDC60-\uDC87\uDC90-\uDCAD\uDCB0-\uDCBB\uDCC0\uDCC1\uDCD0-\uDCD8\uDD00-\uDE57\uDE60-\uDE6D\uDE70-\uDE7C\uDE80-\uDE8A\uDE8E-\uDEC6\uDEC8\uDECD-\uDEDC\uDEDF-\uDEEA\uDEEF-\uDEF8\uDF00-\uDF92\uDF94-\uDFEF\uDFFA]/;
  var Z = /[ \xA0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/;

  // node_modules/entities/dist/decode-codepoint.js
  var c1 = [
    8364,
    0,
    8218,
    402,
    8222,
    8230,
    8224,
    8225,
    710,
    8240,
    352,
    8249,
    338,
    0,
    381,
    0,
    0,
    8216,
    8217,
    8220,
    8221,
    8226,
    8211,
    8212,
    732,
    8482,
    353,
    8250,
    339,
    0,
    382,
    376
  ];
  function isInvalidCodePoint(codePoint) {
    return codePoint === 0 || codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111;
  }
  function replaceCodePoint(codePoint) {
    if (isInvalidCodePoint(codePoint)) {
      return 65533;
    }
    if (codePoint >= 128 && codePoint <= 159) {
      return c1[codePoint - 128] || codePoint;
    }
    return codePoint;
  }
  function codePointToString(codePoint) {
    return codePoint - 1 >>> 0 < 127 || codePoint - 160 >>> 0 < 55136 ? String.fromCharCode(codePoint) : String.fromCodePoint(replaceCodePoint(codePoint));
  }

  // node_modules/entities/dist/internal/decode-shared.js
  var BASE91_INVERSE = /* @__PURE__ */ (() => {
    const table2 = new Uint8Array(127);
    let code2 = 0;
    for (let char = 33; char <= 126; char++) {
      if (char !== 34 && char !== 36 && char !== 92) {
        table2[char] = code2++;
      }
    }
    return table2;
  })();
  function decodeTrieDict(input, resultLength, atomCount, dict1AtomCount, ngramCount, dictSize) {
    const base2 = 91;
    const inputLength = input.length;
    const twoCharBias = dictSize * (base2 - 1);
    let pos = 0;
    const readSlotCode = () => {
      const c12 = BASE91_INVERSE[input.charCodeAt(pos++)];
      return c12 < dictSize ? c12 : c12 * base2 - twoCharBias + BASE91_INVERSE[input.charCodeAt(pos++)];
    };
    const dict2AtomCount = atomCount - dict1AtomCount;
    const slotCount = atomCount + ngramCount;
    const single = new Int32Array(slotCount);
    single.fill(-1, dict1AtomCount, dictSize);
    single.fill(-1, dictSize + dict2AtomCount, slotCount);
    const start = new Int32Array(slotCount);
    const length = new Int32Array(slotCount);
    function decodeDelta(count, off) {
      let previous = 0;
      let slot = off;
      const end = off + count;
      while (slot < end) {
        const code2 = BASE91_INVERSE[input.charCodeAt(pos++)];
        if (code2 < 89) {
          previous += code2;
          single[slot++] = previous;
        } else if (code2 === 89) {
          let runLength = BASE91_INVERSE[input.charCodeAt(pos++)] + 2;
          while (runLength--)
            single[slot++] = ++previous;
        } else {
          const next = BASE91_INVERSE[input.charCodeAt(pos++)];
          previous += 89 + // eslint-disable-next-line unicorn/prefer-minimal-ternary -- branches read a different number of side-effecting input bytes
          (next < 90 ? next * base2 + BASE91_INVERSE[input.charCodeAt(pos++)] : BASE91_INVERSE[input.charCodeAt(pos++)] * 8281 + BASE91_INVERSE[input.charCodeAt(pos++)] * base2 + BASE91_INVERSE[input.charCodeAt(pos++)]);
          single[slot++] = previous;
        }
      }
    }
    decodeDelta(dict1AtomCount, 0);
    decodeDelta(dict2AtomCount, dictSize);
    const references = new Int32Array(ngramCount * 2);
    let poolSize = 0;
    let ngramIndex = 0;
    function readNgramReferences(count, startSlot) {
      for (let index = 0; index < count; index++) {
        const slot = startSlot + index;
        const a = readSlotCode();
        const b = readSlotCode();
        references[ngramIndex * 2] = a;
        references[ngramIndex * 2 + 1] = b;
        ngramIndex += 1;
        start[slot] = poolSize;
        const entryLength = (single[a] < 0 ? length[a] : 1) + (single[b] < 0 ? length[b] : 1);
        length[slot] = entryLength;
        poolSize += entryLength;
      }
    }
    readNgramReferences(ngramCount - dictSize + dict1AtomCount, dictSize + dict2AtomCount);
    readNgramReferences(dictSize - dict1AtomCount, dict1AtomCount);
    const pool = new Uint16Array(poolSize);
    let write = 0;
    for (let index = 0; index < ngramIndex; index++) {
      for (let half = 0; half < 2; half++) {
        const source = references[index * 2 + half];
        const value = single[source];
        if (value < 0) {
          let read = start[source];
          const readEnd = read + length[source];
          while (read < readEnd)
            pool[write++] = pool[read++];
        } else {
          pool[write++] = value;
        }
      }
    }
    const out = new Uint16Array(resultLength);
    let outIndex = 0;
    while (pos < inputLength) {
      let slot = BASE91_INVERSE[input.charCodeAt(pos++)];
      if (slot >= dictSize) {
        slot = slot * base2 - twoCharBias + BASE91_INVERSE[input.charCodeAt(pos++)];
      }
      const value = single[slot];
      if (value < 0) {
        let read = start[slot];
        const readEnd = read + length[slot];
        while (read < readEnd)
          out[outIndex++] = pool[read++];
      } else {
        out[outIndex++] = value;
      }
    }
    return out;
  }

  // node_modules/entities/dist/generated/decode-data-html.js
  var htmlDecodeTree = /* @__PURE__ */ decodeTrieDict("!}.&u%}'&}*'~!6*)%&,~!J~!J~%L~y<~!R,~~%Lu~~#GD~~#|)1#%}^%}2%+#.##%##%}&%##%'#%##&%#%#'%#&#%#&#'#%%#&#%##%#)%''%&%#%#'%#%%#%%}%%%#%#&(23#%%#&-%0%('1#(##%#'##+%'*.:1}#%#6-+(%'%%#%%%}#L'2351&('%}&/N'(0(/*-%(%%}#'+&T%7.2}#&%&#%#36/5##%&%%#&#%%#))2%%##%&&'0~!#*+&'%1~!%).'3q?&%'1~!.##%6(~!+%%%(Gw'rT~!E#<nA%#jZ~!H%(~!42##~!*31&~!G%U~#)5~#`3~!J~!Z~%]~%Y~%C~!q~!u~#kz~%#~!6'~!D~!U~!?~#T~!c%~!G#'~%7|~!G~!J~!G&~#pb~(Df}#%}*&}#%##%##%##&#-}&'#'&%#.++}%mI,#,@&(}*%}*'%&##&#%##%}&0}#.},U},%}+%}&%}#%##&}B%(}(%}+%)})%##%#&}&%##%&}<%}>%#%&}*%}(%}9%}/%})%}*%}*%}?&}&%}3%}&*#%})%#%#)}#&#-#+*%E%%'%'#%}#*V##&##I}#&&##%&%#&&Qf%%))w/0+&%#(#.%-''''++++7}>%4'',##1,#%#&%##&#'##&#*#9)%&%}#*}%,#+P(%A&%#'&##wSD',9E00#y#@}(+}&%&>~!#~!X}#*}(&&}(&}(,%}%&#+&}#&}I%#%}%)#(},'%#*}4%%#%}(''}#/##(##),%-##%%)#&}(.}&%#&}%%}*&#%},&&}&%}#%*'#%})%}D&}&%}-&}6&#&}-,%}#%})-(~+`~,=?~I9'9%~!,#%})%})%}@%}?%}(~!?~#<~#pP~#BG~#=1#%K+~#?#~%;)~#A~#mF1~#A'~'X%'~#lR~#N~'N~#r~#m#-~#i'?%#'%~#B%##%,%#~#_%#0%~#]732~,w~2+#:&#%&'0%&>%}#>##F+)#%&&#(+_}4&}-%}(&}@&}O7Fdf0@+/v4}&WU##&/0#&'('B#%}.%}'+#%}#%%&#&%#%##+#&#)#6#'#.},%}c%},%#%##%&#&%#&~#>'*-.%##%##%}#%%}%'~#)D1}#%*&~#_%%'(~#S2%'.}#~#=##*'*-%}&'%'##&&~'E%.#&~#M4}%%##&'%#~#O1##%&#'+~#<B%##%%'%+~#;#@%}#&%#&&%#(~#H1}'%'##&&~#?A}&'~#D#%32}'&&&&~#[}'(#%}'~#;C})&}%%#%~#=&%,3}%'(#%%~#^'#&&)#%'~#Y%-~#d-%'~#^%%&#&&&}#~#b~2t*&'~&(~&@~0%~e~3}%*''0})&}+~!9##-}#%-hD*)1fC#%/&/fB#40~!+#)*4~!+~!K'&:~!/*7~!.#~!H~!L':~%x&~!H#~!*~%1~!I#~!+A~#p'~!F~~#-#~,,(~.Z~!V~%;'B'mq-W~!N~%I%#&&#&}#%},%%}'%}+X#%}#&}(%}'%}<%}#%}%%'}'%}:~![)9@~%>~#UA%-%##&~!C%~!-.9:~!1~!-^2/:a~!y,D*J#-5)/4~%23,~#G~!L1~!0X3`~!2+~!!0-~&E~!W~!o,>Y&]~%cZx_&~#O*9#A#'#+I'%#)~!0B*-5A+-((F&*M#)(-7-5+'-3a5Vi~!Y~!?+[)%3),ERHm~!+:D,VG.+)?fB%%*(%)'(#&80%1'8`K8?`+'Z#&O&'H5#*9)A%%5&3))0%39+.*7#()&&*=4@**L)<'_&*+..;(#*+)./&0#3)%')-8(4ixD(&.}%,('aI:,)%,k2231T)I'#/-W7,/'Q#.'Y24+h')37</31&83##&0#),H(?'&?/1##%#&&#%''-%&&&#(&''&#.-'%#%%(,')*'&#&#'##%(%(#%('#&##%%%%('%#%#%%#%#&%##h>w+v<ayvyvcg.uuhKr}g/v|g>u9i[~>g5uI~=RvdwEg;v/g;uk!!TTSx]@RT!U!#!@VBRUU!'UTe-d0c`e&gSdicedFcrdTaqb.kYcAohdYd@a3e+d}dMdtd.aJ#bqcK`dle/e.e'dwdPdodddjbEb}ogd^ofdpduc6j?l%d{drdqc)d7bacOdQ%T#Y)X.sR[yH>6Vyv3[xwLu>vo'!*.[yBacahoj>6Rew3[xqdZa#!a&#^(X-[yG>6Vyu3[xvg3sEr|g.u/Ri9db0T#^(Xa)!-[y;>6Vylg4wKs{JwNZt3@3r=c4Z([xlg;wKt!cpq's@v7A'*a(a+!-a#[y<3Dt?3Dt'>6Vym3[xmg9rxsNJwLZt4~?r?db1T#`-!(Xa,!0[yS>6Vz%NuQs.g4wKtnJwNZtS@3r>c4Z([y%g;wKtrdga8!a(!#&T*Y-Xa#!a0<or[yc3Dtq>6Vz43[y3JwNZtf@3s!Ju}!%Dti:pm3c_%X#tjB5pkd6q!r]u?voC'*-a.a2!0a&a+[yI3DtI3Ds~3DtH>6Vyw3[xx;:s#~<5pKJwNZtE@3r~d`a)!a2T#a.(!+U.X1[yT3Dt`3Dtv>6Vz&3[y&g9rxwzcxstPu.<rAJwLZtT~?r@dZa%!a.&^*Za(/Reu[ya>6Vz23[y1g3sEr}wkg{NuQRg{ci(U#5@b`~,cg#U(2WnH5wugcRh7dX#T(Y,a'Ta!!a,[yZ<]mj>6Vz,3[y+Pv#5ReZKu+=,%!H}7ABwkaS?Rh:BcW(X#<]mrj:ubv/ARekdg%!(!a.*Ta(Y.X1!#sP>Rl*Dt6[y>>6Vyo3Wf*jOvuumvuRgRJuq*!:9<B@bX~3jVv&v@s@5Re[d/rQt{uAvo&a&a*)a2!,0Wf!3Dt0=Bs'>6Re}3[xy~<5s%JwJZt1~Gs)c;&!#2sJkNuXvzq7rxu,Re8dka4!a8(aEZ+a@Y.X1Xa)[yd=Bs(3DtP>6Vz53[y4cX#X&Re:avRe9~<5s&JwJZtQ~Gs*i^rzvdRg+Jv{%!2sbB@bX}kdga,!Za?&^*T1/!a'Dt+[y6>6Vyf3Wf%g/u;s4hGu6?Rh-JvZ,!c%#&RoX54Rivj7uyvf8RgTKvZB%*!2sGh<vu5Rgq<=C::9bb~#dZ#T&Ta6Y.X*Dt>[y93Wf)coZ(T,6VyifluvRgC@95@B@bX~/hFu34cC#T,k/unq8w8Q5RkUklwQuzunq8w8Q5Rk8d/rJu?v8w9)-&!a0a;a&aIWejg3sEr/h1s<DtDJvyZqY5aws3Jvy!&Wei~Hr1:au5@Bag>23E~5c:Z&bX};kKv?w&unuVu5Rjc;>bs)#~@:Rh.=ay<a]C;b`}Vd6s/t{uAvoaxa()!a,a7%-a#a2Dt,[yF2Wo[>6Vyt3[xuNuPRi&NuPwpi#RoWh?vf8Ri%Jv]!%Ri:KvxD!.'2WeAjZu`q9rxu,Re7woeAg-unLq(qA_/*2Wg_g3u5q^9:4E}/jTrxrzv=Wkkd~0UX#^^Xa-a1a5T&a=U1a'*aEa]!a*aPaA-adok[y54Rn>;:p3~Dp5g9rpsFNvZqjg3uJp4~<5p0Pw;5qlJwNZt*@3p1Pw:5p/Ou!5p2JvG'!6Vye=<qnJvh_[xhg3v,Rh3kOwOw-sDuev/Re^dha[a%!%!a+#Ta7)-5TaCaO!aka!a)sf[yb2>Rl!9ARiq5E}Qg=ucRkBE|oJrJ_@Wk~@Wk{JrJ_@Wk|@WkyJrJ_@Wk}@WkzJvO_[y2g-vMRmiKuYC!)&>Ri;>Ri<@3RkNc](X#@9Rk=g5vuRmhKvDB!+'=]meg3u4Rmgd)#Y'Vz3CARmfd`a+!%T'!+#Ta1Ta6TaM-sTDt9[yA9sYd'%Y#s[[xpj:ueunaXRgEjRq,v-vuqdd2'`#6Rev<32@5>:2<E}5xIo9a*X#Y(;5RePJvD_g>vyRgNj8w)v8<wggs:RgXiZt|vjx,hSq3ah!-(~@:Ro/Ou!5RhWj^v(pyw8unRhUdx-UY#^Ua.a3a70!)%UX1TaDa)'omRiRRhE[y:3Dsz=Br,>6Vyj3[xkg6ruwjcqsrPw;5r*Ku]D'Zt-@3r(~?r.i[vwv]dU1a--U#`a4(g/vsRhPOu!5RhLj:rmu9Wo!~@:wdh@g/vsRiTjXuvvNr}:RhBj^v(pyw8unRn]dz1UYa'a+^Y(!aETZalaRY.Ta?a4[yDJw1!#qLsW>6Vyrfzq-pLflpwRe|Js>%!Dt@3Dt&Jvy_[xs~HrnjMuwpsw'RecKu+D#'!t<~Grl~?rjg5u-x,gwp{ah!-(~@:Rg~Ou!5Rh'jXuvvNr}:Rh#cW#X/c;&!#2sLi[v7u7RgpJv)(!iLrxu,Re6j7v@s@5Se[e7d`aW!Za(a`T.a#!a3!&aDa-!9)Dt_=6s+3[x~~DR|h~DS6avhGun5RkZj3w)v-]mkKunB!&*]kb97R|i<ARk<c:Z(6Vy}Juh'!wziMRoS:F|vkLuauJv5vtvQRh1d='T+Y#VyO~DR|jcF#T'7R|g97R|kJv3'!ay<Rj,Jvh&!:ReXcsa6*a+#a#_aIRf9aLRf?c,Z&Rf5Rf7c.Z&Rf;Rf>cQ#%T'p-Rf8Rf=ct#%'(*!,p,Rf4p+Rf6Rf:Rf<d~'Ua%U*^UYa(!a,-!#a4YaTalaEX0a8a<Weo3Dt/3Dsx=Br93Wen~Dr;~<5p<JwNZt2@3p=Pw:5p;Ou!5r3c7&!#:p>3Ds}KvGB)_6Vyk2sM=<r7x'eovA(!hFu1ARf}cV#X&@r5j6rvwQa^Rf3c=Za'wkghJv__g;unRggA53B9=b^}%j6uduo5Jq;!(hIv%2Re`Ou4ARe_e%a#^^^Xa&!a*a2!&a6YaP!*ad!#a:aE/5Rn?[y@>6Vyp;:pE~DrY~<5pBJwNZt8@3pCh=rt3rWPw:5pAJup_[xoNuPpF9c!#'45pD5ARn)d8#X'X*3@rU72s]h>v<<sSjJpqvewOJq/(!hNw'5ReBk0s2u3w/w'5ReE5@Jq.!a+JQ!&WeU23d(#Y&RjG5]jBk!u7w&u0udARjEe#+^^^Ub#!a2/a`Z(agT1!a-a;|@TaG!aS[yV=Re~fow'RguNuPRe?bz#'>RoUWeL>:Cbb|?JwPZtVg6ruRmzJvD'!6Vz(g/vmRh~Jvy_[y(g9voRgyx*cy(#2>Ri2B9b]~9kIw9u7rluJu3Rg]dI#a%UY'@=p%CAx.gQZ&RhwwygtRm{x5g_Z'+ABqR9Woa=Bp&dV#^*Xa'!&@o{g4v]Rk;Jv{!%Rk[wkkiA5RkiwwfUB=x,fUuqC&*!>RfTg8v0RfV~ARfSd;rJsAuAv9wR'ae+/aO!a@aza/a#[yQ@Wg!2Wemg3sEr0JvB_g>uvReWg2v+Re=KupB_+[y!2AbY~-~Hr2AJwD!(h<~El>h<~El?Kun@+_:9b`}Kg-v/Ri3g;vtwyk_9]k_d=&T#*U.6qh@Ab`|K9:H|CJv[!&3Dtex'fDwC%!Rf[9WlMd[(^X,!a%Z06Vz!@WgBg=v~Rgvg,QRe@awd,#Y+jTv|Q~EfWj]uNr|~FRfXdy#Y&^Ua%!aO.!(a)Ua;=!a@aKap!a-,a!Ta]a[rSa]p?[y82sK=Bq~;:p:~<5p8Pw:5p7d'#Y'Wf(;RnRi[u4w&RgJJvG'!6Vyh=<r#ijuuv/sIKuYD'ZtG@3p9~Gr&d2#`(g<vtRgFj`u5w&rqpxRf2CJuY!+:wfnTOu!5Rg}jNs1ucv&RfwJvA!&3@q|BDcC#T,k/unq8w8Q5RkTklwQuzunq8w8Q5Rk9dga#!a'!a=#a0!:+Tb*b@aO.a4!aba8aFJv^}?!VyR~Dr<g;u%Rn.~<5p[x'e`wNZtR@3p]Pw:5pZhNvjBp.woe_g5u-r4JwF!%DtO3:ooc7&!#:p^3DtpLuGw(!+%)Dtk6Vz#2sd=<r8d'#Y([y#<x3gJt`w@!)%}MRiowzikRij=]ilxAf3,U(#B2Rf#g0v-Rm[ck{`U#]giKv3>)!&6Ri154s,KuGB_%@r68r:dJ|t`#X(9<E|u2@H|rx3gJu?w'!+'1Nu7Reg4=H~+9<wxgY95Rm]xLggZ-`(X}U2:Ri4h<uOawRmsJv__5@bb{jbV~3dka#a'a]!,#a+U=a>b6a3b%!/aKa/)!arwve^VyJ;:pR~DpTg3uJpS~<5pOPw;5qmPw:5pNOu!5pQJvG'!6Vyx=<qoJvA!{~Jup!%@qk7Rn/KvyD!}''[xz;>wkh'?Rh,x8gyt`w5D!&),(SgyccRgztJ@3pPB5p#d'(Y#<]mmifubw&RgoJvE&!82s^JvF&!8Rf,ADb]~;x=h'rNu]vK!,%'*0RnORh)4Rh*AqQg-vaRnNg;wHwkh'ba~4cE#Ta*x3gctyw@'!+%RnFRnD<4Rn@hFvK5RnCxWg[#`&a0Ua()`1Rm75Rg[c]%X#qi8Rg^NvdRj>BwzgZauwji7Rm6A4wgg]d1#&(*,.0a#Rm;Rm<Rm=Rm>Rm?Rm@RmARmBe%#^^^Xaea?aC/b+(,!a+a#!a/!>a&Ta<aKbD!2wphBRnk[yPw}hE|.=Br-3Dtm>6Vy~g6urRf.x,hPrNav!%'RnqRo%Ro#Nu;q[Pw;5r+JwNZtM@3r)d'#Y'Weh;xChL#`&RnmRnoKu}>%(!Rne~Bs-;2wjcussJv+'!aYSO}6@B<5?ba~8LrNvj!.%*ROwungw~ng~:9;Ri^>wtnig;wHRnixDh@|(UZ.x1h@|)!#:2<H|*xHn]#-UX'3Ro)z=iT}6ARns=Bwsn_wpnaRncw]aR(#UXa&Ua*a/=]iPd'#Y&Ro'WnXf{QRm2hNvj]nZd`'T~&1`{|`#9b]{}c:'!#Wl{>@=be}]?cl{{U#:5Abb}Jds#^YaF!a*b4a#a3aPa>&Tb!bH!*a_!Eau?/a&RjY<]gj>6Vz*;:pe~DrZg,QRj1JwNZtX@wihspcJvZ&!VyX9WmOJu|!|N2WmHJvh&!]ht~Bpbcn&T(!#RmQ<s7Nu;padH#X'`+WmJ@>RmKCARhnKup=!)&Wf+:RhqNuPpf9c!#'45pd5AwghpARn(Ls@w!%,)!RmP@Wfe<E|IJva!&WmNg8vsRmLd`*.`#Y'Xa!axRn*]hrA8Rhug5s@rXg8u!RmMd8#X'X*3@rV72smdI*#UY&RmICARho~GsgxVgd)Ta'U-Y&Xa!T#RnEWnA@Wffg1uDRi0hFvK5RnBxGnG&#`%owp)@wsf+bX}Ze-*1!a*^^^Ua|!#a.aq&Ya2!a>.a6!a:aO`aJDtL[y`@Wg#>6Vz12@wzoYRoZNuPRi!NuPRhzg=ucRi,@=b`{Yg=ucRi-ACJvB!&Sh[ebSh]ebi`wUuFRm4Jw2_[y0JvB!.<Ju(!&SoG}6Shd}6<Ju(!&SoH}6She}6Kur@._g5vHRieJvx!{L2G{Kx6gd'T#?Rh82Wi5cZ#X(g1w)Rm5dW-Y(Ta#!a)!#aYa=wnfE=su2>>bU{0j9udv:<svj8uQv-7RgHdE%#^'sq9sp=>Bb_{TJv`!&g/r|snj6v(us5d,#Y(56H}[978H}]Jw5!&g1rushJvB!+j;v{u5?zDhd}6}bj;v{u5?zDhe}6}ce*#`(^^^a[aea!=!a6a*aoXb1a.!aAbL!b>,b'aL!aV@Wf|2Wlg3[y/JwNZt^@3piPw:5pgJunZou3@rsJva&!Vy_g<v~Rm#JvG'!6Vz0=<r{Ju{%!:pj@WfsiXuJu3Rm:JvZ&!WfA~Bph@c4Z&Dtwax5rubx(#:awRk1@d,#Y&RfjRfid1#,Y(@Wfp2Wlrg5s@ryKu[@!,'=]ig9wlk?Rk>g5u-rqJvy'!@9RkQcH(T#=>Ri~@<wkj(Wj(KuZB*!&<7rw@9RkRcH(T#=>Ri}@<wkj)Wj)dg(Ta2Xa9X#`-!a*CARhg@@=I}d9x;c~#X%so=<sj>2@@=aybb}XjWv0Q~EfEj3vLv;<d,#Y(56H}`978H}_dgaPaFa'a/!#a3Y0a_a;a|!1(a7-[yE3[xt;:pJNvZrrg3uJrvJwNZt=@3pIh=rt3rxPw:5pGOu!5rpJvG'!6Vys=<rz@c4Z&Dt(ax5rtJvZ!&~BpH@wsfNg-vaRlNci*U#=<wei<F}a5@Jq.!a*JQ!%@qZ23d(#Y&RjH5]jCk!u7w&u0udARjFd/prq=tyvpaEa(a:.!a1aZ(@@=I}:9wpd%=<sX55w_h}@@=I{t=ay<aU@@=I}T=ay<2@@=I})?C9:9au@9Cb]}DP~=x-fAZ(2Wl1=ay<aU@@=I}>5@d##Y+jTv|vV~EfFj]uNpn~FRfGdgaK!Z2&!a8a-Tb({E!acTbM*!a(DtY[yYd'%Y#sl[y*hHvh>Re5x2c{Z}.j4uCvcawRiMd+#X+_x&d!},<5RkX;2Hzw@x,gavfB-!{CcF&T#Roe;RodwWbBg5urRgaKvHC*_6Vz+<4opieuew&Rmq@d]&Y)X,T#X0Rh}<BqP=4qS9:ReMg/ujReNJw0!/<Jui%!bd{kawwnemRelAxUa?a3#*.&UX(Ya+a/RhvRnQ<o}9Wmtd-#Y&RgSRmw9;Rmxay=Rmyg-vaRmuxEhSrNu,v-voC!%(aR.a(a7+1Ro1>Ro5CE{A9b]{@;5x#eO{:g;urRi+KrNA!%(Ro3>Ro79;Ri_Ku@>{;&!x%gX|{KunA_+g5QRj/g3u5Rj#g>uERj%wio/xRhS&!,!#^1U}wba{8>>@=be}qC@:D5ba{7Ku+A&!}x?ba}t>>@=be}se(aA^^^Uat!b0#{pa+awUazbGa#aLb9bgaWac'a5TbS=Br!d1#`%scp_Jvl!#rT>Re0JvX&!VyN=H{Fcm#U&:pY=ReaJv2&!]h0=]nUJvG'!6Vy|=<r%JrM_=]h2@Wlud'#)U'Wf'b]{i=]h/Jvh!&~BpWg=v]RnMx+ny#'Nu;pVwjnu=]nwxJnx,T#`&Reqwjnt=]nvieu9vrRjLLuYwP(#+!th@wih5pX~Gr'g5v/Rh4KunA'!-CARnP@wwiN:Rm_9x'cvw>!|l=<saKvAA!0&3@q}>w^e1bp#&Re2Re3BDx7gH#T|f5H|eKuZ>!%(:qNAH{]Jv6!+3B2B9=b^{X<5<B92:E{ZLvhwA(a;a%!igQuyRmad+#Y}m@3Rh5d8#X'X*:AqUAHzmaxwbh<aXRnVcF}RT#Nw&cj#U(BWnug/vsRntdka)(a3+.Zb7aYYan1!bVa@Xa}[y^@b[{G=H{+hFu73Rj&Pv#5ReQcK%T#sig1v{Rj'Ku+D#'!t]~Grm~?rkKuMB!01d5#`'Vy.ta3Dtu~Hroc8#'{^45s85AwZbP&!#Rn!wghxWn#KvEA!)&2RlA2RlBx:h|#(T,=]j09Wobz>x]z/@awRoTd+#Y(az]hFhCrm4d,#Y+jTv|Q~EfMj]uNr|~FRfOdCa!Xa9_X#@<plJvf!%b`{(9;Rgwc;.!#2x7cw#T|UDb]|T5Ju={(!=@E{&Jv)&!Ab`{'awJvf!~*>>@=be{#KuY>!+&4Ezyi[ugv&RjIdea+T)#UXa&T-T&a!Rh9auRmW=]kLg5vuRn+g3u4Rn-Ow6ARn,hHus5xNk?#UX(U~)/g8v0RkD~AwkkF?Ri.OuNBwkkA?Ri/d|a2`a*^UYa.!aBTZaTa'Xa;!(!2!-a#b2[yC>6Vyq3[xr2Wi?g1rusVh%s?DtF~<5rbJs;%!DtBfswKtCj[uvuSsEu3RgVx3o:u+wN'*Zt;@3rd~Grh~?rfg8w)Lq)qE&-a%!>bI|`jWv0vV~EfCjTv|vV~Ef@j]uNpn~FRfBcK#T']gWNu7x,k7q4ai(0!hHv8<RhmkMu9vrsBuev/RhlCJvB!,g<v{wchh~@:Rhji[vrv{wchi~@:RhkdS&a5UY#Ta!RgPwwiI5BwciI~@:Rh`x'iJvj'!5]iJPu8Bwch]~@:Rhach)U#h3rp]gLh@t|Ax,hTq3ah!-(~@:Ro0Ou!5RhXj^v(pyw8unRhVd|)`,^UYas!a?/a2Z'a^Ta{Tb7Ta(a#!a,Wf&9sZ3DtAadamov=Bqt3[xig8vsRm~>waiL2b`{QJv*_Ouv2qgj<v]v2BqfdR'X*X#Y-@3qr~Gqv~?p6hHv-]glPup5Lq+q?_%*b_{qF{n9b^{rOu4ARhpKvCD!+&~Bqp:5Dbb}nwoiKl&unuTuBv]v+ueunaXRf0=Jvh!0nKufu8v1w&w7q%w&uHrz:Rgnj5w,uxDJq/(!hNw'5ReCk0s2u3w/w'5ReFd>Za&!*UaA=<wkgsRnSJv^!%Refifw3vyRgOKu_B'!,<]gkiiu:w&Rh<=C@a^<B57@2F{[<B5@aW:=3away9A5aW=<B=C@a^<B57@2F{Ie-#`(^^^bCara.b8aza6!/bZ,!adTbnTbOb+aFaS!aAT9@Wf~2Wli3Dtl2@d,#Y&RfnRfmJwJZtN~GqyJva&!VyMg<v~Rm%iXuJu3Rm9Jv[_=]ih9wlkDRkCd1#`(@Wg>2Wls3cH#T(@<Rj*=>Ri|b~'#23s9h<~El.d'#Y&Dtxi^rzvdRl#d*#U%(o|B2s`hJwSaxRmDKv4B&!1:Rmdd5#`'Vx}to~Hq{x'f1v3(!BA5ba|bJv_&!Wfug1v]ReIdO+U/Y#&G}-8wze=Rh{g1v]ReHg/uQRf/by#)ibQwERl/cH#T(@<Rj+=>Ri{cNu+vlax-!(#a0qa9<Rii2;;bU{H;x<i=&X#Rk`<4wwi=C9H~8xAI(Y#<azRi@45wXI<B9;5bb~7dL(X#Xa(+!aL6Vy{g5QqOau:5au2@ay547EzbxOcU(UX-T#Ta#:Cbb|A?wjh/b_|SOw6ARgtihr}u7Rhy<d1#T)X1@@=I|~=ay<2@@=aybb}Sj3vLv;<d,#Y(56H}A978H}@dGpvs@uAu`vcw9*!aFa+ai%(b!aXa8.a?a[ozWey=sU2@G}Nch&U#Rf_WexKu+D#'!t:~Gr`~?r^j]uNr|~FRg*j^psurwJt|RmcKv)@&!)7Rkv~Br[@wxfO:Rl3co#U'6Rezj_q#vIuavjRltwzeyh@vr5JqD0!>aY?C9:9au@9Cb]}9cl#U*5;5<H||jbuus1ucv&Rfvg1v~d/pppzqFr^a--a~!aMat1(hFv;Wiz@@=Izoj5uuv-7Rix~Cw`fk2WlVcZ#X,k)u3vWs@u2]ktg;wEx'fBq(_2Wg/jTv|vV~EfoJv]!15x'hzqG!(P~EfU~CRl_j6v(us5x4i-#T(2WmZ?C2F|d>Kq<aj1!*jTqIsBv=Wl`~Cw`fi2WlWj`v0u*~>RlR=c>Z,k#u3vWs@u2]kr<c1Z+jTqIsBv=Wla~Cw`fm2WlXdmb3!a{(arZa`bkTa%TbQTa-a9+c'!aM!/[yL=Bqug.w'RifhFvyDRj.g>vgwyk^9]k^Jv3_@WfbAARkhJw2_[x|JvB_wkoIRoKwkoJRoLd'(Y#<]gm=<9<H|yd'%_X#skDtb3awwqkgNulRkgdB#^',9:p'hJwSaxRmEBwVb8@4=H|qLu+w50&!)@3qs~?pU>Awwn;;Rn=c:Z'ARn<=<qwKvC@!/&~BqqJv6!&]eVb^z^xRge'/a%+^`#Sge}6<4Rn3=]n0Pw2>Rn8Jw0!&>Rn:>Rn6cY#a7+!a&=<wkaNw~h3z_c5Z{=wjh#=]nLKv^D!&)Vyz=bW|swYb<WetcG#T(2wxa@qVx@gD#Y&b^|V5JwG&!5bb|pg/w&RgD@x=kHs=uAvn!a%%/'+RmSRh694Ro`g-vaRmRhHv-]mlxCcS#`&ba~.5cD#Ta)P~=d,#Y(56H{>978H{Dd_#{2^Y%_+qbbb{6g3sERhsbU{?dfa.,`a(Xa<!aiX#(55RiG54RiHcI#T'WiU3RiVNvdwtfcRlKNvdd,#Y&RlHRlExQgf.1*^T'X#Sgf}6Wn4=]hfPrk>Rn7Jw0!&>Rn5>Rn9Lunw?&a2!,5<oq@@wqfdRlJj5Q~=d,#Y(~ARfcOuN]fdDKw;ay(}i!547E}j?cI#T(@5bV}iCbV}hdv(^^Tb?a40,b##Tbo!a*bR!a<b|a/!aKai!aU[yK=]o^g:v>ReGJwPZtK<7Rh+h<~El,Pv#5ReR@awwxjCg,ulRjDJv6&!]j!z?aQeeg>w=Sh<eeJw;!&axEzOg,Qosc!#*:wkeJ]eJ>x'h-u(!%Ro.w~h.zPdNZ(X,Ya![x{;9ReY;wkgxRiF:x?ap#Y&RmUg<s2Rkod]+UY0TZ'!a&A9sw<=bczLNvuw{gqzNhJwSaxRmCKuLay!#&s_Rf-55b^{uJvZa!!c%#(55Ri654wmiu5RiuawLu,vp!+}^%b_}Y9;wkgxba}o>A9:=b^}zKuh=a''!3awRk3c*'!#aHRk6c+Z&Rk5Rk4Jv)&!awRjSawd9*`#0?C2@EzMj8u<uJ5RmbjQrquJu3x,k>uq@_+=ayb^|W~ARkEOuN]k@7dhzV^X/X&a-#zRzSb`zXcJzTT#2WkVKvDBzW!%FzY9;5bbzWjQrquJu3Jw3%!b`zU=ayb^zQd:#X(T-a!6Vyywxh}=b]{Jg=u1RiAdGp~qHtzv!w(wA+a+a;<!aJaYai'anasb(=azRmV:Cbb{MLq2vb!%')RjuRjrRjtRjqx3jnqCw3!%')Rk(Rk+Rk&Rk)Lq2vb!%')Rj{RjxRjzRjwLq2vb!%')RjsRjpRjfRjex3jcqCw3!%')Rk'Rk*RjkRjl9<CbbzfOu4ARhxLq2vb!%')RjyRjvRjhRjgx=joq*uKvb!%')+-Rk.Rk%Rj~Rk-Rk#Rj}x=jdq*uKvb!%')+-Rk,Rk!Rj|RjmRjjRjidAq&qKs@uAv8Aa.'*-a@a&0!aM@a5[y73Dsy3Ds|3Dt):wxgI2sHJwJZt.~Gqxwsf0ikrzt}Rl0Jvy_[xj~HqzKv_A|D!&WfP8axRoVcf,U#k(v]v+ueunaXRf1Ju}'!g8u#Ri=jQw!sCunLprq>!,')~<5qeGzq9F{W=c##%s5au:5aU3CBE|;d4#X(D!a&6Vygx(b;#(=]ed?C2F{N<capoq2r[a&!aPa9,'Pw;5s:@@=I|,55w_h|@@=IzcP~=x'fCqB_2Wl2>aU@@=I|1OuNBc1Z+jTqIsBv=Wlc~Cw`fl2WlZ~AcTa%!Z+jTqIsBv=Wlb~Cw`fh2WlYk+uNqJsBv=WlSg,u3dca3#UXaMYa)TaB-=cM|7T#<bI}l5@B932:aV2G{BOuNBJq:|M!5Ezt=<B=C@a^<B57@2F{v>cB{/T#=ay<bI{3Jv6!a.6BKq0ah&+!5E}HP~Ef{978BaU@@=Iza<7d#.Y#978BaU@@=IzH~AJq0!(@@=IzG978BaU@@=IzFe,aU*Y&^^^bvJb,b:bFad!a,c2Ta>aL.bo6!a#CbTa'T#Re{2Wlh2@G{yg6t~Ro_NvdRfticuRQRllJv3&!x&c|zs@Jw3!%RflwpfkRlpKuL;%(!Re<@G|C2GzdhIvuBwgjAg-u0RjAKQB%!(GzZ@G|5NuuRl7d='T+Y#Vy[g<v~Rm!==G|>JvA!)@wma=]m1ifuaw&RmnLs@vT'!|/+[y,g:v>ReTJw1!#qX=x!eC{bLu+wT&)ZtZauq_~Graci&U#F|89:r_Lupvq!.)&2RlG8RfaC=x!eF{_h?rpWlmd&'!#X|&]k::xJey#`'T|+<E|&2@H|%dE#(^,g;u.RiEg6vjRiC9xCkA{O|zY#g=ucRmXKs0@!&*@G|m@awRknJuh!,3d(}gY}eJvj!%Rm):Jw3!%Rm+Rm-Ls0w(&!a(a#@b[|6cZ#X'7RkxWgAOu4ARn'dH'U#Y*Vz-Wm'CARm}d]*#a%^a*T'aK!a<9bV{PC=p*Jw4!&SgxcbB5r]idw(wBRmF7xFkt#&`(Rm/Rm8E|!JuY_9:Rl5=wrgr2:bbxd@xXfB(a*#T+!.X0X1Ta/a'T&RlDRfL>RlyARl9b[z[>RfZ:RlL:RfRwlg/ARl;9;RlxKv,A/!%7s69<74=BA5ba{-8Bde#`a<XaKYa1,a'P~=wxfB2bZ}}?C972@@=I}r8@55B9;5bb}G978B2@@=aybb}3j3vLv;<Jw3&!>Rfk=ayb^}4~Ad1#`*@@=aybb{w2@>==<bbz]dx+UY#^UaF!a9!bB'Ya1.!ajXa#%olRhD[y=3Dt#Ov5BrHKuMB%!(Rf^Wep~HrJwkiQjKr|~FRg)Ku+D#'!t5~GrF~?rDdV)UY,Z/_7RkuG{<~BrBg,rlsO:235B@bX}|d?a1!#`(6Vyn5@d##Y+jTv|vV~EfIj]uNpn~FRfH7Lq2vb1!a9-978BaU@@=Iz9978BbU}#~AJq0!(@@=Iz8978BaU@@=Iz7~AJQ|}!978BbU}!JvkaK!AdUa21-U#`a+(g/vsRn~Ou!5RPj:rmu9WhOjXuvvNr}:RhAj^v(pyw8unRn[kPr}p|u7vwv]RiSBd;pppzq@qHQa?(b.!a.a`@.|xa(hFv;Wiyj5uuv-7Riw~Cw`fg2WlU978BbU|wOuNBJqG!(P~EfD~CRlQcZ#X,k)u3vWs@u2]ksg;wEx'f@q1_2Wg.j]uNpn~FRfqJv]!15x'h{qG!(@@=IzK~CRl^j6v(us5x4i,#T(2WmY?C2F{1>Kq<aj1!*jTqIsBv=Wld~Cw`fj2Wl[j`v0u*~>RlT=c>Z,k#u3vWs@u2]kq<c1Z+jTqIsBv=Wle~Cw`fn2Wl]dn1#c(a(b^a2!b/bAT(bj!aDa7bu,a_a{c0!2T0g:v>ReD2@G{42@G{5~DpM~<5rc=Bx6i>{RT#RnI@zCx]y]z:2Jv[!zr5Awyk]9]k]dD(Y+X#6Vz.g=wKtgwhaCwgmTWj2Lu,w%_+/[y-B;b^xeg3u3Rj-2@bX{*KrJ<!+'@Wg(g?QRlC@Jv`!%b[zIwsfII}8JQ_@w|kW|=Jv(%!AqcOuNBJvEzh!bYzjLs@wP#(0!oy@>RkdJwMZtc3Dtd@BcG#T'9bWxg2@2Fznd*#Y+;2x'c}w<zizixNgwa#Z'U+!/!a'!a+w~g~z6wcn{Rn}wcnzRn|5Rh%=]nJg5vuRmvNvdRlvcprJu}w*az*a#!%.a.'Bot9qT]kj@Wg'ay2Gzv@Jv`!%b[zEwsfHI}1;ck#Ux`<Cbbx_Lu+w!a&0*!wko*wwo,So,}6Juqxf!E}PigQuyRm`d3(`#8>Rn%:A5B;bZ~%KvhCa!a2!x>k7#Uxb@b{#xaRk7Jw0!)>wwhlShl}6>wwhmShm}6CJvB!.x'hhvj{!!5Bwkhhbaz}x'hivjz~!5Bwkhibaz|xEhTrNu,v-vpD!a%&/)a3a.,%Ro2t[CE{)@3re9b]{%wjo09:rgc:Z&Ro6=<riifuaw&RmoKrNA!%(Ro4>Ro89;Ri`dSaL'UYzxZb)7Rka3xRhT&!,!#^1U}vbaz{>>@=be}yC@:D5bazzKu+A&!}{?ba}y>>@=be}wxBh[t`u~vJvr!%a!a()a,a0a4RoC=]o;Ju(!%RoGRhdwjh`=]oAg>w#Ro?g5vuRo=NvdRl|Ku]C.!&;RoEJvB!%RoORoMBx'h[v+_?w~h`}~5?w~hd~!xKh]oiptu-utv.vp!#%&a30a@a'a+(a/aOp(o~p!RoDJu(!%RoHRhewjha=]oBNvdRl}g>w#Ro@g5vuRo>c[#X']o<CauRoRAd-#Y':RkpauRoQKu]C.!&;RoFJvB!%RoNRoPBx'h]v+_?w~ha}t5?w~he}ue!/UbhYacXaW^Tc&a;b:a-c/#b&aja1(!cL+!bKbt!bmcRc9aIc?8[yW3Dtt94Rg`Jv}!&SiRMzBhEebShEMNuPRe>x7gL#TzuwjirRipc<Z&>on;>z=h-MSh.Mwqczx'a7vj&!>Re4@=ResJt__NuPRi*NuPRi)j]uNr|~FRfzKrJ>_+@Wfy@Wf]2WocKrJ<!+'@Wg%g/QRl@@Jv`!&awRl<wsfFIzgLu(w*!.*&ShBMwvhIRhI9;RhNx1hK'!#Sn]Mx1hK~0!#:2<H~7cNu+w7D*'1ZtW>Rn1~?rOc:Z&Rn2=<rQ<7wjh&=BSnLMc]#X(6Vz)w[b=a!U#9wzgMc3#&(RgMRitRis<x,gKt`ax!&+SioM=BSilMc3#&(RgKRinRimKurB,!&SiQMzBhDebShDM6BJQ!(P~Efx978B2@@=I}WLrJw!!,a*&@G}O@9wkibRid@@x'fKwC!&SlDMSfLMjUv~Q~EfKKv3@a+!(hFv-]mpx/hYZ(C5RiWz<o/MwkhY?So/M@x,gbvfB*&!SgEM:SoeeehFu3:Rgbda(,^TZa)X/7Sg[eb:2RgI~BrMC@wgkc:wwkcRerx3h(uUvK!&*,SnOM4Sh*MArRg;wHRh(x=h;rJvPwI!a4',a'0@Wg&=BSh/Mg>w=Rh=g3w*wwgGRgGcW(X#;Sg}M2Gzk@Jv`!&awRl=wsfGIz`dKZ*T'Y-:RhR7RhQg5u-p`j6v(us5d,#Y+~Awkia?RicOuNBwkibba}Ld6p~tyu_vbAa'a+!a/'a3aEa8a!>Sh,ebJv{!&Sh@ebSaReb9;SgwebNuPRi(NvdRl)NuPRi'hHu^<Rm^Jvv_@Wl(g;u1Si/ebKu'B&!*Sh?eb@Wl'z@aPeb95Si.ebcpputyvjB)!,&a+0a%ShAMWeK@G}C@WfJ9;RhMwvhH9w{ia}ix,hJvRA1(!zAn[MRhHx1hJ~*!#hFv(BSn[MBJQ!(@@=I~'978B2@@=I}2db.Ua<'X}+T#a0XaG2G}E;wkg|wuh!Rh!x,hZu,@)!&So0MVy)C5RiXACJvB!&5RiY5RiZg8w)cG}*T#2@bU}=KsA>(!a.3wkhZba~(x,h^u(A!&(SoCMRhb5Bz=h[eb?w~hb~6x,h_u(A!&(SoDMRhc5Bz=h]eb?w~hc~6e)aA1T#T,^^^c-bMb&blcPaP(a/!0!bA=b5c@a(!bfbrc#2afwmhARnjwchORnp2Wlf3DtsNvdRl-2@wpa<]m0bx(#:awRk2@Jw3!%RfhwpfgRlnKQB%!(G{V@G|'NuuRl6d='T+Y#VyUg<v~Rl~==G|<Jv+'!aYShC}6@B<5?ba~8@Jw3'!g2QRljhLrpWlOd+#Y'g.w'rIg>w*wgj@g-u0Rj@Lu+wT&)ZtUauq]~GrGci&U#F|39:rELrNvj!.%*RhCwunfw~nf~:9;Ri]>wtnhg;wHRnhx3hDs@v~!/+'@Wfr@9RkSNu&Rlo=@<5GzoKs0@_+@Wl+@awRkmJuh!-3d(}pY#qWJvj!%Rm(:Jw3!%Rm,Rm*de&!1U-U#`)Re;@G|.@9Ri82@wjfvRlq=@<5GzpLvOvr!).&2RlF8Rf`C=x!eE{.Jw3_g2QRlkhLrpWlPde(!#U{s,UXa*Ta'[y'g:v>ReS;x0PZ&RnlRnn~HrKJw1}f!=x!eB|2w]aP(#Xa&a*Ta.Ua2a7=]iOd'#Y&Ro&WnWg;u.RiDg6vjRiBNvdRlzhNvj]nYJuW_2Wm3x)kFze{9d])!a.!,Y01!#&aC!a3RndC=ox~BrC@2b^{pg,rlse7x'ksuq!%Rm.E{xidw(wBRmGx9o+)X#wwo-So-}69:Rl4@xSf@a#XZ'X)X,Ta(/ARl8b[xc>RfY:RlI:RfQwlg.ARl:9;Rlwdn'#^XafaQa1X1TaHTa)@b[{zcZ#X'7RkwWg@Ou4ARn&x)kG#{,g7u/RkGdH'U#Y*Vz'Wm&CARm|bx#(A]gUbUzJj9Q~=d,#Y(56H}l978H{U7d,0#U*2>ABb_xZ978BbU{e~AJQ{g!978BbU{hxMh?ad{oUYZ.x1h?{l!#:2<H{mx3n[t{vl!,&a%3Ro(z=iS}6ARnr=Bwsn^wvn`Rnbd`*T}B0!#^X'BG{c9b]{a>>@=be}F?JvS!&BG{d7BG}(Bde#`a1X,Ya@!a'P~=wxf@2bZ}I56B2@@=aybb}08@55B9;5bb}<j3vLv;<Jw3&!>Rfg=ayb^}&OuNBKuLA!)a!P~=x#fD{f2@>==<bbzl?C972@@=Ix^d6rSu,v7w*C(0a)a6#B+a%!sQ[y?3Dt%3[xn~<5rLOu!5p@Ku+D#'!t7~GrP~?rNKvlaya7'!h+v-5qMg=t|cd,U#5AAaa5Abb{S@52B5@a[@52B5Gx[iXueu;d<#`a(!/549C;ag>23ExY5@Dah89b^~689Jv)!~2b[~1Lv'w(%*!a#bX|aPrmawRe]keu7uhv-q6rxu,q`xTo]/a5aU!bNaDXbi!b-!ao!b<bwA!#5@B932:aV2G|:d-)Y#hJrL>RhG<7@C5<H|_=Cau:5aj5@B932:bJ|ng>vIbs)#?C2F|9jPv0w.vISh-MKvUaz(.!9ABbb|[5;5<H|Eg>unwfh;9:4E|YjQsBt|vjx'hYq3!(?C2F|J:2<BaY?C2F|GOu!5x,g|p{ah!-(?C2F|c9:4E|OjXuvvNr}:Rh&i[w*t|cd+U#jJvsu)vsSn~Mkfrmu9p}u7vwv]So!McW#Xa!ax5@A5aY:5;5<H|>kJv~vYrquJu3x4ib#T)2@SmZM?C2F|Bj:rmu9@xPhI(a*a#U#`a3-5Abb|L~@:RhK9:4E|0@52B5G|#C::aY?C2F|-:2<BaY?C2F|.5Jvk!a)javYrquJu3x4ia#T)2@SmYM?C2F|HAxPhH(!a#U#`a*-5Abb|4~@:RhJ9:4E|R@52B5G|F:2<BaY?C2F|Sc^#Xa2j=Qq5CJvB!-g<v{z;hhM?C2F|Zi[vrv{z;hiM?C2F|XKsA>!a)-g<v{z;h[eb?C2F|]i[vrv{z;h]eb?C2F|^iZu.vix,hZq3ah!.(?C2F|QOu!5ShXM:2<BaY?C2F|P", 13494, 2713, 49, 25, 61);

  // node_modules/entities/dist/internal/bin-trie-flags.js
  var BinTrieFlags;
  (function(BinTrieFlags2) {
    BinTrieFlags2[BinTrieFlags2["VALUE_LENGTH"] = 49152] = "VALUE_LENGTH";
    BinTrieFlags2[BinTrieFlags2["FLAG13"] = 8192] = "FLAG13";
    BinTrieFlags2[BinTrieFlags2["BRANCH_LENGTH"] = 8064] = "BRANCH_LENGTH";
    BinTrieFlags2[BinTrieFlags2["JUMP_TABLE"] = 127] = "JUMP_TABLE";
    BinTrieFlags2[BinTrieFlags2["VALUE_MASK"] = 8191] = "VALUE_MASK";
  })(BinTrieFlags || (BinTrieFlags = {}));

  // node_modules/entities/dist/decode.js
  var CharCodes;
  (function(CharCodes2) {
    CharCodes2[CharCodes2["AMP"] = 38] = "AMP";
    CharCodes2[CharCodes2["NUM"] = 35] = "NUM";
    CharCodes2[CharCodes2["SEMI"] = 59] = "SEMI";
    CharCodes2[CharCodes2["EQUALS"] = 61] = "EQUALS";
    CharCodes2[CharCodes2["ZERO"] = 48] = "ZERO";
    CharCodes2[CharCodes2["NINE"] = 57] = "NINE";
    CharCodes2[CharCodes2["LOWER_A"] = 97] = "LOWER_A";
    CharCodes2[CharCodes2["LOWER_X"] = 120] = "LOWER_X";
  })(CharCodes || (CharCodes = {}));
  var TO_LOWER_BIT = 32;
  var CONSUMED_SHIFT = 21;
  var CODE_POINT_MASK = 2097151;
  var CONSUMED_OVERFLOW = 2047;
  var longNumericConsumed = 0;
  function unpackConsumed(packed) {
    const consumed = packed >>> CONSUMED_SHIFT;
    return consumed === CONSUMED_OVERFLOW ? longNumericConsumed : consumed;
  }
  function isNumber(code2) {
    return code2 - CharCodes.ZERO >>> 0 <= 9;
  }
  function isHexadecimalCharacter(code2) {
    return (code2 | TO_LOWER_BIT) - CharCodes.LOWER_A >>> 0 <= 5;
  }
  function isAlpha(code2) {
    return (code2 | TO_LOWER_BIT) - CharCodes.LOWER_A >>> 0 <= 25;
  }
  function isEntityInAttributeInvalidEnd(code2) {
    return code2 === CharCodes.EQUALS || isAlpha(code2) || isNumber(code2);
  }
  var EntityDecoderState;
  (function(EntityDecoderState2) {
    EntityDecoderState2[EntityDecoderState2["EntityStart"] = 0] = "EntityStart";
    EntityDecoderState2[EntityDecoderState2["NumericStart"] = 1] = "NumericStart";
    EntityDecoderState2[EntityDecoderState2["NumericDecimal"] = 2] = "NumericDecimal";
    EntityDecoderState2[EntityDecoderState2["NumericHex"] = 3] = "NumericHex";
    EntityDecoderState2[EntityDecoderState2["NamedEntity"] = 4] = "NamedEntity";
  })(EntityDecoderState || (EntityDecoderState = {}));
  var DecodingMode;
  (function(DecodingMode2) {
    DecodingMode2[DecodingMode2["Legacy"] = 0] = "Legacy";
    DecodingMode2[DecodingMode2["Strict"] = 1] = "Strict";
    DecodingMode2[DecodingMode2["Attribute"] = 2] = "Attribute";
  })(DecodingMode || (DecodingMode = {}));
  function determineBranch(decodeTree, current, nodeIndex, char) {
    const branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
    const jumpOffset = current & BinTrieFlags.JUMP_TABLE;
    if (jumpOffset) {
      if (branchCount === 0) {
        return char === jumpOffset ? nodeIndex : -1;
      }
      const slot = char - jumpOffset;
      if (slot >>> 0 >= branchCount)
        return -1;
      const stored = decodeTree[nodeIndex + slot];
      return stored === 0 ? -1 : nodeIndex + branchCount + stored - 1 & 65535;
    }
    if (branchCount === 0)
      return -1;
    const packedKeySlots = branchCount + 1 >> 1;
    const branchEnd = nodeIndex + packedKeySlots + branchCount;
    for (let index = 0; index < branchCount; index++) {
      const packed = decodeTree[nodeIndex + (index >> 1)];
      const key = packed >> ((index & 1) << 3) & 255;
      if (key === char) {
        const pointerIndex = nodeIndex + packedKeySlots + index;
        return branchEnd + decodeTree[pointerIndex] & 65535;
      }
      if (key > char)
        return -1;
    }
    return -1;
  }
  function readTrieValue(decodeTree, nodeIndex, valueLength) {
    if (valueLength === 1) {
      return String.fromCharCode(decodeTree[nodeIndex] & BinTrieFlags.VALUE_MASK);
    }
    if (valueLength === 2) {
      return String.fromCharCode(decodeTree[nodeIndex + 1]);
    }
    return String.fromCharCode(decodeTree[nodeIndex + 1], decodeTree[nodeIndex + 2]);
  }
  function parseNumericEntity(input, numberStart, inputLength) {
    let offset = numberStart + 1;
    let cp = 0;
    let digitStart = offset;
    if (offset < inputLength && (input.charCodeAt(offset) | TO_LOWER_BIT) === CharCodes.LOWER_X) {
      offset += 1;
      digitStart = offset;
      while (offset < inputLength) {
        const char = input.charCodeAt(offset);
        if (isNumber(char)) {
          cp = cp * 16 + (char - CharCodes.ZERO);
        } else if (isHexadecimalCharacter(char)) {
          cp = cp * 16 + ((char | TO_LOWER_BIT) - CharCodes.LOWER_A + 10);
        } else {
          break;
        }
        offset += 1;
      }
    } else {
      while (offset < inputLength) {
        const digit = input.charCodeAt(offset) - CharCodes.ZERO;
        if (digit >>> 0 > 9)
          break;
        cp = cp * 10 + digit;
        offset += 1;
      }
    }
    if (offset === digitStart)
      return 0;
    if (offset < inputLength && input.charCodeAt(offset) === CharCodes.SEMI) {
      offset += 1;
    }
    if (cp > 1114111)
      cp = 1114112;
    let consumed = offset - numberStart;
    if (consumed >= CONSUMED_OVERFLOW) {
      longNumericConsumed = consumed;
      consumed = CONSUMED_OVERFLOW;
    }
    return consumed << CONSUMED_SHIFT | cp;
  }
  function decodeWithTrie(input, isStrict, isAttribute) {
    const decodeTree = htmlDecodeTree;
    let offset = input.indexOf("&");
    if (offset < 0)
      return input;
    const inputLength = input.length;
    let chunkStart = 0;
    let result = "";
    const root2 = decodeTree[0];
    const rootJumpOffset = root2 & BinTrieFlags.JUMP_TABLE;
    const rootBranchCount = (root2 & BinTrieFlags.BRANCH_LENGTH) >> 7;
    do {
      const entityStart = offset + 1;
      const firstChar = input.charCodeAt(entityStart);
      let consumed;
      let value;
      if (firstChar === CharCodes.NUM) {
        const packed = parseNumericEntity(input, entityStart, inputLength);
        consumed = unpackConsumed(packed);
        if (isStrict && consumed > 0 && input.charCodeAt(entityStart + consumed - 1) !== CharCodes.SEMI) {
          consumed = 0;
        }
        value = consumed === 0 ? "" : codePointToString(packed & CODE_POINT_MASK);
      } else if (isAlpha(firstChar)) {
        consumed = 0;
        value = "";
        const rootSlotIndex = firstChar - rootJumpOffset;
        let nodeIndex;
        if (rootSlotIndex >>> 0 < rootBranchCount) {
          const stored = decodeTree[1 + rootSlotIndex];
          nodeIndex = stored === 0 ? -1 : rootBranchCount + stored & 65535;
        } else {
          nodeIndex = -1;
        }
        let bestNodeIndex = 0;
        let bestValueLength = 0;
        let current = nodeIndex < 0 ? 0 : decodeTree[nodeIndex];
        let index = entityStart + 1;
        trie: while (index < inputLength) {
          while (
            // Value-less, non-run node with a nonzero jump offset.
            (current & (BinTrieFlags.VALUE_LENGTH | BinTrieFlags.FLAG13)) === 0 && (current & BinTrieFlags.JUMP_TABLE) !== 0
          ) {
            const jumpOffset = current & BinTrieFlags.JUMP_TABLE;
            const branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
            if (branchCount === 0) {
              if (input.charCodeAt(index) !== jumpOffset)
                break trie;
              nodeIndex += 1;
            } else {
              const slot = input.charCodeAt(index) - jumpOffset;
              if (slot >>> 0 >= branchCount)
                break trie;
              const stored = decodeTree[nodeIndex + 1 + slot];
              if (stored === 0)
                break trie;
              nodeIndex = nodeIndex + branchCount + stored & 65535;
            }
            current = decodeTree[nodeIndex];
            index += 1;
            if (index >= inputLength)
              break trie;
          }
          if ((current & (BinTrieFlags.VALUE_LENGTH | BinTrieFlags.FLAG13)) === BinTrieFlags.FLAG13) {
            const runLength = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
            if (input.charCodeAt(index) !== (current & BinTrieFlags.JUMP_TABLE)) {
              break;
            }
            index += 1;
            const remaining = runLength - 1;
            let wordIndex = nodeIndex + 1;
            let charIndexInPacked = 0;
            for (; charIndexInPacked + 1 < remaining; charIndexInPacked += 2) {
              const packed = decodeTree[wordIndex];
              if (input.charCodeAt(index) !== (packed & 255))
                break trie;
              index += 1;
              if (input.charCodeAt(index) !== (packed >> 8 & 255))
                break trie;
              index += 1;
              wordIndex += 1;
            }
            if (charIndexInPacked < remaining) {
              if (input.charCodeAt(index) !== (decodeTree[wordIndex] & 255))
                break;
              index += 1;
            }
            nodeIndex += 1 + (runLength >> 1);
            current = decodeTree[nodeIndex];
            continue;
          }
          const valueLength = current >>> 14;
          const char = input.charCodeAt(index);
          if (valueLength !== 0) {
            if (char === CharCodes.SEMI) {
              consumed = index - entityStart + 1;
              value = valueLength === 1 ? String.fromCharCode(current & BinTrieFlags.VALUE_MASK) : readTrieValue(decodeTree, nodeIndex, valueLength);
              break;
            }
            if (!isStrict && (current & BinTrieFlags.FLAG13) === 0) {
              consumed = index - entityStart;
              bestNodeIndex = nodeIndex;
              bestValueLength = valueLength;
            }
            if (valueLength === 1)
              break;
          }
          const next = determineBranch(decodeTree, current, nodeIndex + (valueLength || 1), char);
          if (next < 0)
            break;
          nodeIndex = next;
          current = decodeTree[nodeIndex];
          index += 1;
        }
        if (value === "") {
          const finalVL = current >>> 14;
          if (finalVL !== 0 && !isStrict && (current & BinTrieFlags.FLAG13) === 0) {
            consumed = index - entityStart;
            bestNodeIndex = nodeIndex;
            bestValueLength = finalVL;
          }
          if (consumed > 0) {
            value = readTrieValue(decodeTree, bestNodeIndex, bestValueLength);
          }
        }
      } else {
        consumed = 0;
        value = "";
      }
      if (consumed === 0 || isAttribute && firstChar !== CharCodes.NUM && input.charCodeAt(entityStart + consumed - 1) !== CharCodes.SEMI && entityStart + consumed < inputLength && isEntityInAttributeInvalidEnd(input.charCodeAt(entityStart + consumed))) {
        offset = entityStart;
      } else {
        if (chunkStart < offset) {
          result += input.slice(chunkStart, offset);
        }
        result += value;
        offset = chunkStart = entityStart + consumed;
      }
      if (input.charCodeAt(offset) !== CharCodes.AMP) {
        offset = input.indexOf("&", offset);
      }
    } while (offset >= 0);
    return result + input.slice(chunkStart);
  }
  function decodeHTMLStrict(htmlString) {
    return decodeWithTrie(htmlString, true, false);
  }

  // node_modules/entities/dist/index.js
  var EntityLevel;
  (function(EntityLevel2) {
    EntityLevel2[EntityLevel2["XML"] = 0] = "XML";
    EntityLevel2[EntityLevel2["HTML"] = 1] = "HTML";
  })(EntityLevel || (EntityLevel = {}));
  var EncodingMode;
  (function(EncodingMode2) {
    EncodingMode2[EncodingMode2["UTF8"] = 0] = "UTF8";
    EncodingMode2[EncodingMode2["ASCII"] = 1] = "ASCII";
    EncodingMode2[EncodingMode2["Extensive"] = 2] = "Extensive";
    EncodingMode2[EncodingMode2["Attribute"] = 3] = "Attribute";
    EncodingMode2[EncodingMode2["Text"] = 4] = "Text";
  })(EncodingMode || (EncodingMode = {}));

  // node_modules/linkify-it/build/index.mjs
  var REBuilder = class {
    src_Any = Any.source;
    src_Cc = Cc.source;
    src_Z = Z.source;
    src_P = P.source;
    src_ZPCc = [
      this.src_Z,
      this.src_P,
      this.src_Cc
    ].join("|");
    src_ZCc = [this.src_Z, this.src_Cc].join("|");
    cache = {};
    opts = {
      maxLength: 1e4,
      urlAuth: false,
      schema_names: []
    };
    constructor(opts = {}) {
      this.opts = {
        ...this.opts,
        ...opts
      };
    }
    set(opts = {}) {
      this.opts = {
        ...this.opts,
        ...opts
      };
      this.cache = {};
      return this;
    }
    escapeRE(str) {
      return str.replace(/[.?*+^$[\]\\(){}|-]/g, "\\$&");
    }
    nestedPairRE(open, close, depth = 4) {
      const openRE = this.escapeRE(open);
      const closeRE = this.escapeRE(close);
      const atom = `(?:(?!${this.src_ZCc}|${openRE}|${closeRE}).)`;
      let pair = `${openRE}${atom}{0,1000}${closeRE}`;
      for (let level = 2; level <= depth; level++) pair = `${openRE}(?:${atom}|${pair}){0,1000}${closeRE}`;
      return pair;
    }
    get_text_separators() {
      return this.cache.text_separators ??= /[><\uff5c]/;
    }
    get_pseudo_letter() {
      return this.cache.src_pseudo_letter ??= new RegExp(`(?:(?!${this.get_text_separators().source}|${this.src_ZPCc})${this.src_Any})`);
    }
    get_ipv4_addr() {
      return this.cache.src_ip4 ??= /* @__PURE__ */ new RegExp("(?:(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])[.]){3}(?:25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]|[0-9])");
    }
    get_ipv6_addr() {
      const h16 = "[0-9A-Fa-f]{1,4}";
      const ls32 = `(?:(?:${h16}:${h16})|${this.get_ipv4_addr().source})`;
      return this.cache.src_ip6_addr ??= new RegExp(`(?:(?:${h16}:){6}${ls32}|::(?:${h16}:){5}${ls32}|(?:${h16})?::(?:${h16}:){4}${ls32}|(?:(?:${h16}:){0,1}${h16})?::(?:${h16}:){3}${ls32}|(?:(?:${h16}:){0,2}${h16})?::(?:${h16}:){2}${ls32}|(?:(?:${h16}:){0,3}${h16})?::${h16}:${ls32}|(?:(?:${h16}:){0,4}${h16})?::${ls32}|(?:(?:${h16}:){0,5}${h16})?::${h16}|(?:(?:${h16}:){0,6}${h16})?::)`);
    }
    get_ipv6_url_host() {
      return this.cache.src_ip6_host ??= new RegExp(`\\[${this.get_ipv6_addr().source}\\]`);
    }
    get_ipv6_mail_host() {
      return this.cache.src_ipv6_mail_host ??= new RegExp(`\\[IPv6:${this.get_ipv6_addr().source}\\]`);
    }
    get_auth() {
      return this.cache.src_auth ??= new RegExp(`(?:(?:(?!${this.src_ZCc}|[@/\\[\\]()]).){1,50}@)?`);
    }
    get_port() {
      return this.cache.src_port ??= /* @__PURE__ */ new RegExp("(?::(?:6(?:[0-4]\\d{3}|5(?:[0-4]\\d{2}|5(?:[0-2]\\d|3[0-5])))|[1-5]?\\d{1,4}))?");
    }
    get_host_terminator() {
      return this.cache.src_host_terminator ??= new RegExp(`(?=$|${this.get_text_separators().source}|${this.src_ZPCc})(?!${this.opts["---"] ? "-(?!--)|" : "-|"}_|:\\d|\\.-|\\.(?!$|${this.src_ZPCc}))`);
    }
    get_path_terminator() {
      return this.cache.src_path_terminator ??= new RegExp(`${this.src_ZPCc}|${this.get_text_separators().source}`);
    }
    get_path() {
      return this.cache.src_path ??= new RegExp(`(?:[/?#](?:${this.nestedPairRE("[", "]")}|${this.nestedPairRE("(", ")")}|${this.nestedPairRE("{", "}")}|\\"(?:(?!${this.src_ZCc}|["]).){1,100}\\"|\\'(?:(?!${this.src_ZCc}|[']).){1,100}\\'|\\'(?=${this.get_pseudo_letter().source}|[-])|\\.{2,20}[:]?[a-zA-Z0-9%/&]|\\.(?!${this.src_ZCc}|[.]|$)|` + (this.opts["---"] ? "\\-(?!--(?:[^-]|$))(?:-{0,19})|" : "\\-{1,20}|") + `,(?!${this.src_ZCc}|$)|;(?!${this.src_ZCc}|$)|\\!{1,20}(?!${this.src_ZCc}|[!]|$)|\\?(?!${this.src_ZCc}|[?]|$)|` + this.get_path_extra().source + `[\\\\/:%@#&=_~*]|(?!${this.get_path_terminator().source}).){1,${this.opts.maxLength}}|\\/)?`);
    }
    get_mail_name() {
      return this.cache.src_mail_name ??= /* @__PURE__ */ new RegExp("[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9](?:[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9]|[.](?=[-!#$%&'*+/=?^_`{|}~a-zA-Z0-9])){0,63}");
    }
    get_xn() {
      return this.cache.src_xn ??= /* @__PURE__ */ new RegExp("xn--[a-z0-9\\-]{1,59}");
    }
    get_tld() {
      if (this.cache.tld) return this.cache.tld;
      const tlds_src = [...new Set(this.opts.tlds || [])].sort().reverse().join("|");
      this.cache.tld = new RegExp(`${tlds_src || "$#none#$"}|${this.get_xn().source}`);
      return this.cache.tld;
    }
    get_domain_root() {
      return this.cache.src_domain_root ??= new RegExp("(?:" + this.get_xn().source + `|${this.get_pseudo_letter().source}{1,63})`);
    }
    get_domain() {
      return this.cache.src_domain ??= new RegExp("(?:" + this.get_xn().source + `|(?:${this.get_pseudo_letter().source})|(?:${this.get_pseudo_letter().source}(?:-|${this.get_pseudo_letter().source}){0,61}${this.get_pseudo_letter().source}))`);
    }
    get_url_host_port() {
      return this.cache.url_host_port ??= new RegExp("(?:" + this.get_ipv6_url_host().source + `|(?:(?:(?:${this.get_domain().source})\\.){0,10}${this.get_domain().source}))` + this.get_port().source + this.get_host_terminator().source);
    }
    get_fuzzy_url_host_port() {
      return this.cache.fuzzy_url_host_port ??= new RegExp("(?:" + (this.opts.fuzzyIP ? this.get_ipv4_addr().source + "|" : "") + `(?:(?:(?:${this.get_domain().source})\\.){1,10}(?:${this.get_tld().source})))` + this.get_host_terminator().source);
    }
    get_mail_host() {
      return this.cache.src_mail_host ??= new RegExp("(?:" + this.get_ipv6_mail_host().source + `|(?:(?:(?:${this.get_domain().source})\\.){0,4}${this.get_domain().source}))` + this.get_host_terminator().source);
    }
    get_fuzzy_mail_host() {
      return this.cache.src_fuzzy_mail_host ??= new RegExp("(?:" + this.get_ipv6_mail_host().source + `|(?:(?:(?:${this.get_domain().source})[.]){1,4}${this.get_domain_root().source}))` + this.get_host_terminator().source);
    }
    get_path_extra() {
      return this.cache.src_path_extra ??= /* @__PURE__ */ new RegExp("");
    }
    get_fuzzy_mail_host_search() {
      return this.cache.mail_fuzzy_host_search ??= new RegExp(`@${this.get_fuzzy_mail_host().source}`, "ig");
    }
    get_fuzzy_link_search() {
      return this.cache.link_fuzzy_search ??= new RegExp(`(^|(?![.:/\\-_@])(?:[$+<=>^\`|\uFF5C]|${this.src_ZPCc}))(?:(?![$+<=>^\`|\uFF5C])${this.get_fuzzy_url_host_port().source}${this.get_path().source})`, "ig");
    }
    get_http_validator() {
      return this.cache.http_validator ??= new RegExp("\\/\\/" + (this.opts.urlAuth ? this.get_auth().source : "") + this.get_url_host_port().source + this.get_path().source, "iy");
    }
    get_relative_proto_validator() {
      return this.cache.relative_proto_validator ??= new RegExp((this.opts.urlAuth ? this.get_auth().source : "") + `(?:localhost|${this.get_ipv6_url_host().source}|(?:(?:${this.get_domain().source})[.]){1,10}${this.get_domain_root().source})` + this.get_port().source + this.get_host_terminator().source + this.get_path().source, "iy");
    }
    get_mail_name_validator() {
      return this.cache.mail_name_validator ??= new RegExp(`(?:^|${this.get_text_separators().source}|"|\\(|${this.src_ZCc})(${this.get_mail_name().source})$`);
    }
    get_mailto_validator() {
      return this.cache.mailto_validator ??= new RegExp(`${this.get_mail_name().source}@${this.get_mail_host().source}`, "iy");
    }
    get_schema_names() {
      return this.cache.schema_names ??= new RegExp((this.opts.schema_names || []).map((name) => this.escapeRE(name)).join("|"));
    }
    get_schema_search() {
      return this.cache.schema_search ??= new RegExp(`(^|(?!_)(?:[><\uFF5C]|${this.src_ZPCc}))(${this.get_schema_names().source})`, "ig");
    }
    get_schema_at_start() {
      return this.cache.schema_at_start ??= new RegExp(`^${this.get_schema_search().source}`, "i");
    }
  };
  var web_schema = {
    validate: (text2, pos, self) => {
      const re = self.re.get_http_validator();
      re.lastIndex = pos;
      const m = re.exec(text2);
      return m ? m[0].length : 0;
    },
    normalize: (match, self) => self.normalize(match)
  };
  var defaultSchemas = {
    "http:": web_schema,
    "https:": web_schema,
    "ftp:": web_schema,
    "//": {
      validate: function(text2, pos, self) {
        const re = self.re.get_relative_proto_validator();
        re.lastIndex = pos;
        const m = re.exec(text2);
        if (m) {
          if (pos >= 3 && text2[pos - 3] === ":") return 0;
          if (pos >= 3 && text2[pos - 3] === "/") return 0;
          return m[0].length;
        }
        return 0;
      },
      normalize: (match, self) => self.normalize(match)
    },
    "mailto:": {
      validate: function(text2, pos, self) {
        const re = self.re.get_mailto_validator();
        re.lastIndex = pos;
        const m = re.exec(text2);
        return m ? m[0].length : 0;
      },
      normalize: (match, self) => self.normalize(match)
    }
  };
  var tlds_2ch = "a:cdefgilmnoqrstuwxz|b:abdefghijmnorstvwyz|c:acdfghiklmnoruvwxyz|d:ejkmoz|e:cegrstu|f:ijkmor|g:abdefghilmnpqrstuwy|h:kmnrtu|i:delmnoqrst|j:emop|k:eghimnprwyz|l:abcikrstuvy|m:acdeghklmnopqrstuvwxyz|n:acefgilopruz|o:m|p:aefghklmnrstwy|q:a|r:eosuw|s:abcdeghijklmnortuvxyz|t:cdfghjklmnortvwz|u:agksyz|v:aceginu|w:fs|y:et|z:amw";
  var tlds_default = "biz|com|edu|gov|net|org|pro|web|xxx|aero|asia|coop|info|museum|name|shop|\u0440\u0444";
  function unpackTlds() {
    const result = tlds_default.split("|");
    tlds_2ch.split("|").forEach((item) => {
      const sep = item.indexOf(":");
      const prefix = item.slice(0, sep);
      for (const suffix of item.slice(sep + 1)) result.push(prefix + suffix);
    });
    return result;
  }
  var defaultOptions = {
    fuzzyLink: false,
    fuzzyEmail: true,
    fuzzyIP: false,
    "---": false,
    tlds: unpackTlds(),
    urlAuth: false,
    maxLength: 1e4
  };
  var Match = class {
    /** Prefix (protocol) for matched string. Empty for fuzzy links. */
    schema;
    /** First position of matched string. */
    index;
    /** Next position after matched string. */
    lastIndex;
    /** Matched string. */
    raw;
    /** Normalized text of matched string. */
    text;
    /** Normalized URL of matched string. */
    url;
    constructor(text2, schema, index, lastIndex) {
      const raw = text2.slice(index, lastIndex);
      this.schema = schema.toLowerCase();
      this.index = index;
      this.lastIndex = lastIndex;
      this.raw = raw;
      this.text = raw;
      this.url = raw;
    }
  };
  var LinkifyIt = class {
    __opts__;
    __schemas__;
    re;
    /**
    * Creates new linkifier instance.
    *
    * By default understands:
    *
    * - `http(s)://...` , `ftp://...`, `mailto:...` & `//...` links
    * - "fuzzy" emails (foo@bar.com).
    *
    * See {@link LinkifyConstructorOptions} for available options.
    *
    * @param options Recognition options.
    *
    * @example
    * ```javascript
    * import { LinkifyIt } from 'linkify-it'
    *
    * const linkify = new LinkifyIt({ fuzzyLink: true })
    *
    * linkify
    *   .tlds(require('tlds'))       // Reload with full TLD list
    *   .tlds('onion', true)         // Add unofficial `.onion` domain
    *   .add('ftp:', null)           // Disable `ftp:` protocol
    *   .set({ fuzzyIP: true })      // Enable IPs in fuzzy links
    *
    * console.log(linkify.test('Site github.com!')) // true
    * console.log(linkify.match('Site github.com!'))
    * ```
    */
    constructor(options = {}) {
      const { rebuilder, ...linkifyOptions } = options;
      this.__opts__ = {
        ...defaultOptions,
        ...linkifyOptions
      };
      this.__schemas__ = { ...defaultSchemas };
      this.re = rebuilder || new REBuilder();
      this.re.set({
        ...this.__opts__,
        schema_names: Object.keys(this.__schemas__)
      });
    }
    /**
    * Add new rule definition.
    *
    * `schema` is a link prefix (usually, protocol name with `:` at the end,
    * `skype:` for example). `linkify-it` makes sure that prefix is not
    * preceded with alphanumeric char and symbols. Only whitespaces and
    * punctuation allowed.
    *
    * `definition` is a rule to check tail after link prefix. To disable an
    * existing rule, pass `null`.
    *
    * @param schema Rule name (fixed pattern prefix).
    * @param definition Schema definition, or `null` to disable the rule.
    *
    * See [twitter mentions example](https://github.com/markdown-it/linkify-it/blob/master/examples/twitter.mjs).
    */
    add(schema, definition = null) {
      if (!definition) delete this.__schemas__[schema];
      else {
        const def = {
          normalize: (match, self) => self.normalize(match),
          ...definition
        };
        this.__schemas__[schema] = def;
      }
      this.re.set({
        ...this.__opts__,
        schema_names: Object.keys(this.__schemas__)
      });
      return this;
    }
    /**
    * Set recognition options for links without schema.
    *
    * @param options Recognition options.
    */
    set(options = {}) {
      this.__opts__ = {
        ...this.__opts__,
        ...options
      };
      this.re.set({
        ...this.__opts__,
        schema_names: Object.keys(this.__schemas__)
      });
      return this;
    }
    /**
    * Searches linkifiable pattern and returns `true` on success or `false` on fail.
    *
    * @param text Text to scan.
    */
    test(text2) {
      if (!text2.length) return false;
      let m, re;
      re = this.re.get_schema_search();
      re.lastIndex = 0;
      while ((m = re.exec(text2)) !== null) if (this.testSchemaAt(text2, m[2], re.lastIndex)) return true;
      if (this.__opts__.fuzzyLink && this.__schemas__["http:"]) {
        re = this.re.get_fuzzy_link_search();
        re.lastIndex = 0;
        if (re.exec(text2) !== null) return true;
      }
      if (this.__opts__.fuzzyEmail && this.__schemas__["mailto:"]) {
        if (text2.indexOf("@") >= 0) {
          const mailHostRe = this.re.get_fuzzy_mail_host_search();
          const mailNameRe = this.re.get_mail_name_validator();
          mailHostRe.lastIndex = 0;
          while ((m = mailHostRe.exec(text2)) !== null) {
            const name = text2.slice(Math.max(0, m.index - 65), m.index);
            if (mailNameRe.test(name)) return true;
          }
        }
      }
      return false;
    }
    /**
    * Similar to {@link LinkifyIt.test} but checks only specific protocol tail exactly
    * at given position. Returns length of found pattern (0 on fail).
    *
    * @param text Text to scan.
    * @param schema Rule (schema) name.
    * @param pos Text offset to check from.
    */
    testSchemaAt(text2, schema, pos) {
      if (!this.__schemas__[schema.toLowerCase()]) return 0;
      return this.__schemas__[schema.toLowerCase()].validate(text2.slice(0, pos + this.__opts__.maxLength), pos, this);
    }
    /**
    * Returns array of found link descriptions or `null` on fail. We strongly
    * recommend to use {@link LinkifyIt.test} first, for best speed.
    *
    * @param text Text to scan.
    */
    match(text2) {
      const result = [];
      const schemaRe = this.re.get_schema_search();
      let fuzzyLinkRe;
      let mailHostRe;
      let mailNameRe;
      let fuzzyLinkCandidate;
      let fuzzyEmailCandidate;
      let schemaPrefix;
      let schemaDone = false;
      let fuzzyLinkDone = false;
      let fuzzyEmailDone = false;
      let pos = 0;
      if (!text2.length) return null;
      schemaRe.lastIndex = 0;
      if (this.__opts__.fuzzyLink && this.__schemas__["http:"]) {
        fuzzyLinkRe = this.re.get_fuzzy_link_search();
        fuzzyLinkRe.lastIndex = 0;
      }
      if (this.__opts__.fuzzyEmail && this.__schemas__["mailto:"]) {
        mailHostRe = this.re.get_fuzzy_mail_host_search();
        mailHostRe.lastIndex = 0;
        mailNameRe = this.re.get_mail_name_validator();
      }
      for (; ; ) {
        const scanFrom = Math.max(pos - 1, 0);
        if (mailHostRe && mailNameRe && !fuzzyEmailDone && (!fuzzyEmailCandidate || fuzzyEmailCandidate.index < pos)) {
          if (mailHostRe.lastIndex < scanFrom) mailHostRe.lastIndex = scanFrom;
          for (; ; ) {
            const m = mailHostRe.exec(text2);
            if (!m) {
              fuzzyEmailDone = true;
              fuzzyEmailCandidate = void 0;
              break;
            }
            const name = mailNameRe.exec(text2.slice(Math.max(0, m.index - 65), m.index));
            if (!name) continue;
            fuzzyEmailCandidate = {
              schema: "mailto:",
              index: m.index - name[1].length,
              lastIndex: m.index + m[0].length
            };
            if (fuzzyEmailCandidate.index >= pos) break;
            if (mailHostRe.lastIndex < scanFrom) mailHostRe.lastIndex = scanFrom;
          }
        }
        if (fuzzyLinkRe && !fuzzyLinkDone && (!fuzzyLinkCandidate || fuzzyLinkCandidate.index < pos)) {
          if (fuzzyLinkRe.lastIndex < scanFrom) fuzzyLinkRe.lastIndex = scanFrom;
          for (; ; ) {
            const m = fuzzyLinkRe.exec(text2);
            if (!m) {
              fuzzyLinkDone = true;
              fuzzyLinkCandidate = void 0;
              break;
            }
            fuzzyLinkCandidate = {
              schema: "",
              index: m.index + m[1].length,
              lastIndex: m.index + m[0].length
            };
            if (fuzzyLinkCandidate.index >= pos) break;
            if (fuzzyLinkRe.lastIndex < scanFrom) fuzzyLinkRe.lastIndex = scanFrom;
          }
        }
        let fuzzyCandidate = fuzzyEmailCandidate;
        if (!fuzzyCandidate || fuzzyLinkCandidate && (fuzzyLinkCandidate.index < fuzzyCandidate.index || fuzzyLinkCandidate.index === fuzzyCandidate.index && fuzzyLinkCandidate.lastIndex > fuzzyCandidate.lastIndex)) fuzzyCandidate = fuzzyLinkCandidate;
        let schemaCandidate;
        if (!schemaDone) for (; ; ) {
          if (!schemaPrefix) {
            if (schemaRe.lastIndex < scanFrom) schemaRe.lastIndex = scanFrom;
            const m = schemaRe.exec(text2);
            if (!m) {
              schemaDone = true;
              break;
            }
            schemaPrefix = {
              schema: m[2],
              index: m.index + m[1].length,
              lastIndex: m.index + m[0].length
            };
          }
          if (schemaPrefix.index < pos) {
            schemaPrefix = void 0;
            continue;
          }
          if (fuzzyCandidate && schemaPrefix.index > fuzzyCandidate.index) break;
          const prefix = schemaPrefix;
          schemaPrefix = void 0;
          const len = this.testSchemaAt(text2, prefix.schema, prefix.lastIndex);
          if (len) {
            schemaCandidate = {
              schema: prefix.schema,
              index: prefix.index,
              lastIndex: prefix.lastIndex + len
            };
            break;
          }
        }
        let candidate = schemaCandidate;
        if (!candidate || fuzzyEmailCandidate && (fuzzyEmailCandidate.index < candidate.index || fuzzyEmailCandidate.index === candidate.index && fuzzyEmailCandidate.lastIndex > candidate.lastIndex)) candidate = fuzzyEmailCandidate;
        if (!candidate || fuzzyLinkCandidate && (fuzzyLinkCandidate.index < candidate.index || fuzzyLinkCandidate.index === candidate.index && fuzzyLinkCandidate.lastIndex > candidate.lastIndex)) candidate = fuzzyLinkCandidate;
        if (!candidate) break;
        if (candidate === fuzzyEmailCandidate) fuzzyEmailCandidate = void 0;
        else if (candidate === fuzzyLinkCandidate) fuzzyLinkCandidate = void 0;
        const match = new Match(text2, candidate.schema, candidate.index, candidate.lastIndex);
        if (match.schema) this.__schemas__[match.schema].normalize(match, this);
        else this.normalize(match);
        result.push(match);
        pos = candidate.lastIndex;
      }
      if (result.length) return result;
      return null;
    }
    /**
    * Returns fully-formed (not fuzzy) link if it starts at the beginning
    * of the string, and null otherwise.
    *
    * @param text Text to scan.
    */
    matchAtStart(text2) {
      if (!text2.length) return null;
      const m = this.re.get_schema_at_start().exec(text2);
      if (!m) return null;
      const len = this.testSchemaAt(text2, m[2], m[0].length);
      if (!len) return null;
      const match = new Match(text2, m[2], m.index + m[1].length, m.index + m[0].length + len);
      this.__schemas__[match.schema].normalize(match, this);
      return match;
    }
    /**
    * Load (or merge) new TLDs list. Those are used for fuzzy links (without
    * prefix) to avoid false positives. By default this algorithm is used:
    *
    * - hostname with any 2-letter root zones are ok.
    * - biz|com|edu|gov|net|org|pro|web|xxx|aero|asia|coop|info|museum|name|shop|рф
    *   are ok.
    * - encoded (`xn--...`) root zones are ok.
    *
    * If list is replaced, then exact match for 2-chars root zones will be checked.
    *
    * @param list List of TLDs.
    * @param keepOld Merge with current list if `true` (`false` by default).
    */
    tlds(list2, keepOld = false) {
      list2 = Array.isArray(list2) ? list2 : [list2];
      if (!keepOld) this.__opts__.tlds = list2;
      else this.__opts__.tlds = this.__opts__.tlds.concat(list2);
      this.re.set({
        ...this.__opts__,
        schema_names: Object.keys(this.__schemas__)
      });
      return this;
    }
    /**
    * Default normalizer (if schema does not define its own).
    *
    * @param match Match to normalize.
    */
    normalize(match) {
      if (!match.schema) match.url = `http://${match.url}`;
      if (match.schema === "mailto:" && !/^mailto:/i.test(match.url)) match.url = `mailto:${match.url}`;
    }
  };

  // node_modules/punycode.js/punycode.es6.js
  var maxInt = 2147483647;
  var base = 36;
  var tMin = 1;
  var tMax = 26;
  var skew = 38;
  var damp = 700;
  var initialBias = 72;
  var initialN = 128;
  var delimiter = "-";
  var regexPunycode = /^xn--/;
  var regexNonASCII = /[^\0-\x7F]/;
  var regexSeparators = /[\x2E\u3002\uFF0E\uFF61]/g;
  var errors = {
    "overflow": "Overflow: input needs wider integers to process",
    "not-basic": "Illegal input >= 0x80 (not a basic code point)",
    "invalid-input": "Invalid input"
  };
  var baseMinusTMin = base - tMin;
  var floor = Math.floor;
  var stringFromCharCode = String.fromCharCode;
  function error(type) {
    throw new RangeError(errors[type]);
  }
  function map(array, callback) {
    const result = [];
    let length = array.length;
    while (length--) {
      result[length] = callback(array[length]);
    }
    return result;
  }
  function mapDomain(domain, callback) {
    const parts = domain.split("@");
    let result = "";
    if (parts.length > 1) {
      result = parts[0] + "@";
      domain = parts[1];
    }
    domain = domain.replace(regexSeparators, ".");
    const labels = domain.split(".");
    const encoded = map(labels, callback).join(".");
    return result + encoded;
  }
  function ucs2decode(string) {
    const output = [];
    let counter = 0;
    const length = string.length;
    while (counter < length) {
      const value = string.charCodeAt(counter++);
      if (value >= 55296 && value <= 56319 && counter < length) {
        const extra = string.charCodeAt(counter++);
        if ((extra & 64512) == 56320) {
          output.push(((value & 1023) << 10) + (extra & 1023) + 65536);
        } else {
          output.push(value);
          counter--;
        }
      } else {
        output.push(value);
      }
    }
    return output;
  }
  var ucs2encode = (codePoints) => String.fromCodePoint(...codePoints);
  var basicToDigit = function(codePoint) {
    if (codePoint >= 48 && codePoint < 58) {
      return 26 + (codePoint - 48);
    }
    if (codePoint >= 65 && codePoint < 91) {
      return codePoint - 65;
    }
    if (codePoint >= 97 && codePoint < 123) {
      return codePoint - 97;
    }
    return base;
  };
  var digitToBasic = function(digit, flag) {
    return digit + 22 + 75 * (digit < 26) - ((flag != 0) << 5);
  };
  var adapt = function(delta, numPoints, firstTime) {
    let k = 0;
    delta = firstTime ? floor(delta / damp) : delta >> 1;
    delta += floor(delta / numPoints);
    for (; delta > baseMinusTMin * tMax >> 1; k += base) {
      delta = floor(delta / baseMinusTMin);
    }
    return floor(k + (baseMinusTMin + 1) * delta / (delta + skew));
  };
  var decode2 = function(input) {
    const output = [];
    const inputLength = input.length;
    let i = 0;
    let n = initialN;
    let bias = initialBias;
    let basic = input.lastIndexOf(delimiter);
    if (basic < 0) {
      basic = 0;
    }
    for (let j = 0; j < basic; ++j) {
      if (input.charCodeAt(j) >= 128) {
        error("not-basic");
      }
      output.push(input.charCodeAt(j));
    }
    for (let index = basic > 0 ? basic + 1 : 0; index < inputLength; ) {
      const oldi = i;
      for (let w = 1, k = base; ; k += base) {
        if (index >= inputLength) {
          error("invalid-input");
        }
        const digit = basicToDigit(input.charCodeAt(index++));
        if (digit >= base) {
          error("invalid-input");
        }
        if (digit > floor((maxInt - i) / w)) {
          error("overflow");
        }
        i += digit * w;
        const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
        if (digit < t) {
          break;
        }
        const baseMinusT = base - t;
        if (w > floor(maxInt / baseMinusT)) {
          error("overflow");
        }
        w *= baseMinusT;
      }
      const out = output.length + 1;
      bias = adapt(i - oldi, out, oldi == 0);
      if (floor(i / out) > maxInt - n) {
        error("overflow");
      }
      n += floor(i / out);
      i %= out;
      output.splice(i++, 0, n);
    }
    return String.fromCodePoint(...output);
  };
  var encode2 = function(input) {
    const output = [];
    input = ucs2decode(input);
    const inputLength = input.length;
    let n = initialN;
    let delta = 0;
    let bias = initialBias;
    for (const currentValue of input) {
      if (currentValue < 128) {
        output.push(stringFromCharCode(currentValue));
      }
    }
    const basicLength = output.length;
    let handledCPCount = basicLength;
    if (basicLength) {
      output.push(delimiter);
    }
    while (handledCPCount < inputLength) {
      let m = maxInt;
      for (const currentValue of input) {
        if (currentValue >= n && currentValue < m) {
          m = currentValue;
        }
      }
      const handledCPCountPlusOne = handledCPCount + 1;
      if (m - n > floor((maxInt - delta) / handledCPCountPlusOne)) {
        error("overflow");
      }
      delta += (m - n) * handledCPCountPlusOne;
      n = m;
      for (const currentValue of input) {
        if (currentValue < n && ++delta > maxInt) {
          error("overflow");
        }
        if (currentValue === n) {
          let q = delta;
          for (let k = base; ; k += base) {
            const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
            if (q < t) {
              break;
            }
            const qMinusT = q - t;
            const baseMinusT = base - t;
            output.push(
              stringFromCharCode(digitToBasic(t + qMinusT % baseMinusT, 0))
            );
            q = floor(qMinusT / baseMinusT);
          }
          output.push(stringFromCharCode(digitToBasic(q, 0)));
          bias = adapt(delta, handledCPCountPlusOne, handledCPCount === basicLength);
          delta = 0;
          ++handledCPCount;
        }
      }
      ++delta;
      ++n;
    }
    return output.join("");
  };
  var toUnicode = function(input) {
    return mapDomain(input, function(string) {
      return regexPunycode.test(string) ? decode2(string.slice(4).toLowerCase()) : string;
    });
  };
  var toASCII = function(input) {
    return mapDomain(input, function(string) {
      return regexNonASCII.test(string) ? "xn--" + encode2(string) : string;
    });
  };
  var punycode = {
    /**
     * A string representing the current Punycode.js version number.
     * @memberOf punycode
     * @type String
     */
    "version": "2.3.1",
    /**
     * An object of methods to convert from JavaScript's internal character
     * representation (UCS-2) to Unicode code points, and back.
     * @see <https://mathiasbynens.be/notes/javascript-encoding>
     * @memberOf punycode
     * @type Object
     */
    "ucs2": {
      "decode": ucs2decode,
      "encode": ucs2encode
    },
    "decode": decode2,
    "encode": encode2,
    "toASCII": toASCII,
    "toUnicode": toUnicode
  };
  var punycode_es6_default = punycode;

  // node_modules/markdown-it/dist/markdown-it.mjs
  var __defProp2 = Object.defineProperty;
  var __exportAll = (all, no_symbols) => {
    let target = {};
    for (var name in all) __defProp2(target, name, {
      get: all[name],
      enumerable: true
    });
    if (!no_symbols) __defProp2(target, Symbol.toStringTag, { value: "Module" });
    return target;
  };
  var utils_exports = /* @__PURE__ */ __exportAll({
    arrayReplaceAt: () => arrayReplaceAt,
    asciiTrim: () => asciiTrim,
    callable: () => callable,
    escapeHtml: () => escapeHtml,
    escapeRE: () => escapeRE,
    fromCodePoint: () => fromCodePoint,
    isMdAsciiPunct: () => isMdAsciiPunct,
    isPunctChar: () => isPunctChar,
    isPunctCharCode: () => isPunctCharCode,
    isSpace: () => isSpace,
    isValidEntityCode: () => isValidEntityCode,
    isWhiteSpace: () => isWhiteSpace,
    lib: () => lib,
    normalizeReference: () => normalizeReference,
    unescapeAll: () => unescapeAll,
    unescapeMd: () => unescapeMd
  });
  function callable(cls) {
    const wrapper = function(...args) {
      return Reflect.construct(cls, args, new.target && new.target !== wrapper ? new.target : cls);
    };
    Object.defineProperty(wrapper, "name", { value: cls.name });
    Object.setPrototypeOf(wrapper, cls);
    wrapper.prototype = cls.prototype;
    return wrapper;
  }
  function arrayReplaceAt(src, pos, newElements) {
    return [].concat(src.slice(0, pos), newElements, src.slice(pos + 1));
  }
  function isValidEntityCode(c) {
    if (c >= 55296 && c <= 57343) return false;
    if (c >= 64976 && c <= 65007) return false;
    if ((c & 65535) === 65535 || (c & 65535) === 65534) return false;
    if (c >= 0 && c <= 8) return false;
    if (c === 11) return false;
    if (c >= 14 && c <= 31) return false;
    if (c >= 127 && c <= 159) return false;
    if (c > 1114111) return false;
    return true;
  }
  function fromCodePoint(c) {
    if (c > 65535) {
      c -= 65536;
      const surrogate1 = 55296 + (c >> 10);
      const surrogate2 = 56320 + (c & 1023);
      return String.fromCharCode(surrogate1, surrogate2);
    }
    return String.fromCharCode(c);
  }
  var UNESCAPE_MD_RE = /\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g;
  var UNESCAPE_ALL_RE = new RegExp(`${UNESCAPE_MD_RE.source}|${/&([a-z#][a-z0-9]{1,31});/gi.source}`, "gi");
  var DIGITAL_ENTITY_TEST_RE = /^#((?:x[a-f0-9]{1,8}|[0-9]{1,8}))$/i;
  function replaceEntityPattern(match, name) {
    if (name.charCodeAt(0) === 35 && DIGITAL_ENTITY_TEST_RE.test(name)) {
      const code2 = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      if (isValidEntityCode(code2)) return fromCodePoint(code2);
      return match;
    }
    const decoded = decodeHTMLStrict(match);
    if (decoded !== match) return decoded;
    return match;
  }
  function unescapeMd(str) {
    if (str.indexOf("\\") < 0) return str;
    return str.replace(UNESCAPE_MD_RE, "$1");
  }
  function unescapeAll(str) {
    if (str.indexOf("\\") < 0 && str.indexOf("&") < 0) return str;
    return str.replace(UNESCAPE_ALL_RE, function(match, escaped, entity2) {
      if (escaped) return escaped;
      return replaceEntityPattern(match, entity2);
    });
  }
  var HTML_ESCAPE_TEST_RE = /[&<>"]/;
  var HTML_ESCAPE_REPLACE_RE = /[&<>"]/g;
  var HTML_REPLACEMENTS = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  };
  function replaceUnsafeChar(ch) {
    return HTML_REPLACEMENTS[ch];
  }
  function escapeHtml(str) {
    if (HTML_ESCAPE_TEST_RE.test(str)) return str.replace(HTML_ESCAPE_REPLACE_RE, replaceUnsafeChar);
    return str;
  }
  var REGEXP_ESCAPE_RE = /[.?*+^$[\]\\(){}|-]/g;
  function escapeRE(str) {
    return str.replace(REGEXP_ESCAPE_RE, "\\$&");
  }
  function isSpace(code2) {
    switch (code2) {
      case 9:
      case 32:
        return true;
    }
    return false;
  }
  function isWhiteSpace(code2) {
    if (code2 >= 8192 && code2 <= 8202) return true;
    switch (code2) {
      case 9:
      case 10:
      case 11:
      case 12:
      case 13:
      case 32:
      case 160:
      case 5760:
      case 8239:
      case 8287:
      case 12288:
        return true;
    }
    return false;
  }
  function isPunctChar(ch) {
    return P.test(ch) || S.test(ch);
  }
  function isPunctCharCode(code2) {
    return isPunctChar(fromCodePoint(code2));
  }
  function isMdAsciiPunct(ch) {
    switch (ch) {
      case 33:
      case 34:
      case 35:
      case 36:
      case 37:
      case 38:
      case 39:
      case 40:
      case 41:
      case 42:
      case 43:
      case 44:
      case 45:
      case 46:
      case 47:
      case 58:
      case 59:
      case 60:
      case 61:
      case 62:
      case 63:
      case 64:
      case 91:
      case 92:
      case 93:
      case 94:
      case 95:
      case 96:
      case 123:
      case 124:
      case 125:
      case 126:
        return true;
      default:
        return false;
    }
  }
  function normalizeReference(str) {
    str = str.trim().replace(/\s+/g, " ");
    return str.toLowerCase().toUpperCase();
  }
  function isAsciiTrimmable(c) {
    return c === 32 || c === 9 || c === 10 || c === 13;
  }
  function asciiTrim(str) {
    let start = 0;
    for (; start < str.length; start++) if (!isAsciiTrimmable(str.charCodeAt(start))) break;
    let end = str.length - 1;
    for (; end >= start; end--) if (!isAsciiTrimmable(str.charCodeAt(end))) break;
    return str.slice(start, end + 1);
  }
  var lib = {
    mdurl: mdurl_exports,
    ucmicro: build_exports
  };
  function parseLinkLabel(state2, start, disableNested) {
    let level, found, marker, prevPos;
    const max = state2.posMax;
    const oldPos = state2.pos;
    state2.pos = start + 1;
    level = 1;
    while (state2.pos < max) {
      marker = state2.src.charCodeAt(state2.pos);
      if (marker === 93) {
        level--;
        if (level === 0) {
          found = true;
          break;
        }
      }
      prevPos = state2.pos;
      state2.md.inline.skipToken(state2);
      if (marker === 91) {
        if (prevPos === state2.pos - 1) level++;
        else if (disableNested) {
          state2.pos = oldPos;
          return -1;
        }
      }
    }
    let labelEnd = -1;
    if (found) labelEnd = state2.pos;
    state2.pos = oldPos;
    return labelEnd;
  }
  function parseLinkDestination(str, start, max) {
    let code2;
    let pos = start;
    const result = {
      ok: false,
      pos: 0,
      str: ""
    };
    if (str.charCodeAt(pos) === 60) {
      pos++;
      while (pos < max) {
        code2 = str.charCodeAt(pos);
        if (code2 === 10) return result;
        if (code2 === 60) return result;
        if (code2 === 62) {
          result.pos = pos + 1;
          result.str = unescapeAll(str.slice(start + 1, pos));
          result.ok = true;
          return result;
        }
        if (code2 === 92 && pos + 1 < max) {
          pos += 2;
          continue;
        }
        pos++;
      }
      return result;
    }
    let level = 0;
    while (pos < max) {
      code2 = str.charCodeAt(pos);
      if (code2 === 32) break;
      if (code2 < 32 || code2 === 127) break;
      if (code2 === 92 && pos + 1 < max) {
        if (str.charCodeAt(pos + 1) === 32) {
          pos++;
          continue;
        }
        pos += 2;
        continue;
      }
      if (code2 === 40) {
        level++;
        if (level > 32) return result;
      }
      if (code2 === 41) {
        if (level === 0) break;
        level--;
      }
      pos++;
    }
    if (start === pos) return result;
    if (level !== 0) return result;
    result.str = unescapeAll(str.slice(start, pos));
    result.pos = pos;
    result.ok = true;
    return result;
  }
  function parseLinkTitle(str, start, max, prev_state) {
    let code2;
    let pos = start;
    const state2 = {
      ok: false,
      can_continue: false,
      pos: 0,
      str: "",
      marker: 0
    };
    if (prev_state) {
      state2.str = prev_state.str;
      state2.marker = prev_state.marker;
    } else {
      if (pos >= max) return state2;
      let marker = str.charCodeAt(pos);
      if (marker !== 34 && marker !== 39 && marker !== 40) return state2;
      start++;
      pos++;
      if (marker === 40) marker = 41;
      state2.marker = marker;
    }
    while (pos < max) {
      code2 = str.charCodeAt(pos);
      if (code2 === state2.marker) {
        state2.pos = pos + 1;
        state2.str += unescapeAll(str.slice(start, pos));
        state2.ok = true;
        return state2;
      } else if (code2 === 40 && state2.marker === 41) return state2;
      else if (code2 === 92 && pos + 1 < max) pos++;
      pos++;
    }
    state2.can_continue = true;
    state2.str += unescapeAll(str.slice(start, pos));
    return state2;
  }
  var helpers_exports = /* @__PURE__ */ __exportAll({
    parseLinkDestination: () => parseLinkDestination,
    parseLinkLabel: () => parseLinkLabel,
    parseLinkTitle: () => parseLinkTitle
  });
  function _typeof(o) {
    "@babel/helpers - typeof";
    return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o2) {
      return typeof o2;
    } : function(o2) {
      return o2 && "function" == typeof Symbol && o2.constructor === Symbol && o2 !== Symbol.prototype ? "symbol" : typeof o2;
    }, _typeof(o);
  }
  function toPrimitive(t, r) {
    if ("object" != _typeof(t) || !t) return t;
    var e = t[Symbol.toPrimitive];
    if (void 0 !== e) {
      var i = e.call(t, r || "default");
      if ("object" != _typeof(i)) return i;
      throw new TypeError("@@toPrimitive must return a primitive value.");
    }
    return ("string" === r ? String : Number)(t);
  }
  function toPropertyKey(t) {
    var i = toPrimitive(t, "string");
    return "symbol" == _typeof(i) ? i : i + "";
  }
  function _defineProperty(e, r, t) {
    return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
      value: t,
      enumerable: true,
      configurable: true,
      writable: true
    }) : e[r] = t, e;
  }
  var Token = class {
    constructor(type, tag, nesting) {
      _defineProperty(
        this,
        /**
        * Source map info. Format: `[ line_begin, line_end ]`
        */
        "map",
        null
      );
      _defineProperty(
        this,
        /**
        * nesting level, the same as `state.level`
        */
        "level",
        0
      );
      _defineProperty(
        this,
        /**
        * An array of child nodes (inline and img tokens)
        */
        "children",
        null
      );
      _defineProperty(
        this,
        /**
        * In a case of self-closing tag (code, html, fence, etc.),
        * it has contents of this tag.
        */
        "content",
        ""
      );
      _defineProperty(
        this,
        /**
        * '*' or '_' for emphasis, fence string for fence, etc.
        */
        "markup",
        ""
      );
      _defineProperty(
        this,
        /**
        * Additional information:
        *
        * - Info string for "fence" tokens
        * - The value "auto" for autolink "link_open" and "link_close" tokens
        * - The string value of the item marker for ordered-list "list_item_open" tokens
        */
        "info",
        ""
      );
      _defineProperty(
        this,
        /**
        * True for block-level tokens, false for inline tokens.
        * Used in renderer to calculate line breaks
        */
        "block",
        false
      );
      _defineProperty(
        this,
        /**
        * If it's true, ignore this element when rendering. Used for tight lists
        * to hide paragraphs.
        */
        "hidden",
        false
      );
      this.type = type;
      this.tag = tag;
      this.attrs = null;
      this.nesting = nesting;
      this.meta = null;
    }
    /**
    * Search attribute index by name.
    */
    attrIndex(name) {
      if (!this.attrs) return -1;
      const attrs = this.attrs;
      for (let i = 0, len = attrs.length; i < len; i++) if (attrs[i][0] === name) return i;
      return -1;
    }
    /**
    * Add `[ name, value ]` attribute to list. Init attrs if necessary
    */
    attrPush(attrData) {
      if (this.attrs) this.attrs.push(attrData);
      else this.attrs = [attrData];
    }
    /**
    * Set `name` attribute to `value`. Override old value if exists.
    */
    attrSet(name, value) {
      const idx = this.attrIndex(name);
      const attrData = [name, value];
      if (idx < 0) this.attrPush(attrData);
      else this.attrs[idx] = attrData;
    }
    /**
    * Get the value of attribute `name`, or null if it does not exist.
    */
    attrGet(name) {
      const idx = this.attrIndex(name);
      let value = null;
      if (idx >= 0) value = this.attrs[idx][1];
      return value;
    }
    /**
    * Join value to existing attribute via space. Or create new attribute if not
    * exists. Useful to operate with token classes.
    */
    attrJoin(name, value) {
      const idx = this.attrIndex(name);
      if (idx < 0) this.attrPush([name, value]);
      else this.attrs[idx][1] = `${this.attrs[idx][1]} ${value}`;
    }
  };
  var Ruler = class {
    constructor() {
      _defineProperty(
        this,
        /** @internal */
        "__rules__",
        []
      );
      _defineProperty(
        this,
        /** @internal */
        "__cache__",
        null
      );
    }
    /** @internal */
    __find__(name) {
      for (let i = 0; i < this.__rules__.length; i++) if (this.__rules__[i].name === name) return i;
      return -1;
    }
    /** @internal */
    __compile__() {
      const chains = /* @__PURE__ */ new Set();
      this.__rules__.forEach((rule) => {
        if (!rule.enabled) return;
        rule.alt.forEach((altName) => {
          if (altName) chains.add(altName);
        });
      });
      this.__cache__ = /* @__PURE__ */ Object.create(null);
      this.__cache__[""] = [];
      this.__rules__.forEach((rule) => {
        if (rule.enabled) this.__cache__[""].push(rule.fn);
      });
      chains.forEach((chain) => {
        this.__cache__[chain] = [];
        this.__rules__.forEach((rule) => {
          if (rule.enabled && rule.alt.indexOf(chain) >= 0) this.__cache__[chain].push(rule.fn);
        });
      });
    }
    /**
    * Replace rule by name with new function & options. Throws error if name not
    * found.
    *
    * @example Replace existing typographer replacement rule with new one
    * ```javascript
    * import MarkdownIt from 'markdown-it'
    * const md = new MarkdownIt()
    *
    * md.core.ruler.at('replacements', function replace(state) {
    *   //...
    * });
    * ```
    */
    at(name, fn, options = {}) {
      const index = this.__find__(name);
      if (index === -1) throw new Error(`Parser rule not found: ${name}`);
      this.__rules__[index].fn = fn;
      this.__rules__[index].alt = options.alt || [];
      this.__cache__ = null;
    }
    /**
    * Add new rule to chain before one with given name. See also
    * {@link Ruler.after}, {@link Ruler.push}.
    *
    * @example
    * ```javascript
    * import MarkdownIt from 'markdown-it'
    * const md = new MarkdownIt()
    *
    * md.block.ruler.before('paragraph', 'my_rule', function replace(state) {
    *   //...
    * });
    * ```
    */
    before(beforeName, ruleName, fn, options = {}) {
      const index = this.__find__(beforeName);
      if (index === -1) throw new Error(`Parser rule not found: ${beforeName}`);
      this.__rules__.splice(index, 0, {
        name: ruleName,
        enabled: true,
        fn,
        alt: options.alt || []
      });
      this.__cache__ = null;
    }
    /**
    * Add new rule to chain after one with given name. See also
    * {@link Ruler.before}, {@link Ruler.push}.
    *
    * @example
    * ```javascript
    * import MarkdownIt from 'markdown-it'
    * const md = new MarkdownIt()
    *
    * md.inline.ruler.after('text', 'my_rule', function replace(state) {
    *   //...
    * });
    * ```
    */
    after(afterName, ruleName, fn, options = {}) {
      const index = this.__find__(afterName);
      if (index === -1) throw new Error(`Parser rule not found: ${afterName}`);
      this.__rules__.splice(index + 1, 0, {
        name: ruleName,
        enabled: true,
        fn,
        alt: options.alt || []
      });
      this.__cache__ = null;
    }
    /**
    * Push new rule to the end of chain. See also
    * {@link Ruler.before}, {@link Ruler.after}.
    *
    * @example
    * ```javascript
    * import MarkdownIt from 'markdown-it'
    * const md = new MarkdownIt()
    *
    * md.core.ruler.push('my_rule', function replace(state) {
    *   //...
    * });
    * ```
    */
    push(ruleName, fn, options = {}) {
      this.__rules__.push({
        name: ruleName,
        enabled: true,
        fn,
        alt: options.alt || []
      });
      this.__cache__ = null;
    }
    /**
    * Enable rules with given names. If any rule name not found - throw Error.
    * Errors can be disabled by second param.
    *
    * See also {@link Ruler.disable}, {@link Ruler.enableOnly}.
    *
    * Returns list of found rule names (if no exception happened).
    */
    enable(list2, ignoreInvalid = false) {
      if (!Array.isArray(list2)) list2 = [list2];
      const result = [];
      list2.forEach((name) => {
        const idx = this.__find__(name);
        if (idx < 0) {
          if (ignoreInvalid) return;
          throw new Error(`Rules manager: invalid rule name ${name}`);
        }
        this.__rules__[idx].enabled = true;
        result.push(name);
      });
      this.__cache__ = null;
      return result;
    }
    /**
    * Enable rules with given names, and disable everything else. If any rule name
    * not found - throw Error. Errors can be disabled by second param.
    *
    * See also {@link Ruler.disable}, {@link Ruler.enable}.
    */
    enableOnly(list2, ignoreInvalid = false) {
      if (!Array.isArray(list2)) list2 = [list2];
      this.__rules__.forEach((rule) => {
        rule.enabled = false;
      });
      this.enable(list2, ignoreInvalid);
    }
    /**
    * Disable rules with given names. If any rule name not found - throw Error.
    * Errors can be disabled by second param.
    *
    * See also {@link Ruler.enable}, {@link Ruler.enableOnly}.
    *
    * Returns list of found rule names (if no exception happened).
    */
    disable(list2, ignoreInvalid = false) {
      if (!Array.isArray(list2)) list2 = [list2];
      const result = [];
      list2.forEach((name) => {
        const idx = this.__find__(name);
        if (idx < 0) {
          if (ignoreInvalid) return;
          throw new Error(`Rules manager: invalid rule name ${name}`);
        }
        this.__rules__[idx].enabled = false;
        result.push(name);
      });
      this.__cache__ = null;
      return result;
    }
    /**
    * Return array of active functions (rules) for given chain name. It analyzes
    * rules configuration, compiles caches if not exists and returns result.
    *
    * Default chain name is `''` (empty string). It can't be skipped. That's
    * done intentionally, to keep signature monomorphic for high speed.
    */
    getRules(chainName) {
      if (!this.__cache__) this.__compile__();
      return this.__cache__[chainName] || [];
    }
  };
  var default_rules = {};
  default_rules.code_inline = function(tokens, idx, options, env, slf) {
    const token = tokens[idx];
    return `<code${slf.renderAttrs(token)}>${escapeHtml(token.content)}</code>`;
  };
  default_rules.code_block = function(tokens, idx, options, env, slf) {
    const token = tokens[idx];
    return `<pre${slf.renderAttrs(token)}><code>${escapeHtml(tokens[idx].content)}</code></pre>
`;
  };
  default_rules.fence = function(tokens, idx, options, env, slf) {
    const token = tokens[idx];
    const info = token.info ? unescapeAll(token.info).trim() : "";
    let langName = "";
    let langAttrs = "";
    if (info) {
      const arr = info.split(/(\s+)/g);
      langName = arr[0];
      langAttrs = arr.slice(2).join("");
    }
    let highlighted;
    if (options.highlight) highlighted = options.highlight(token.content, langName, langAttrs) || escapeHtml(token.content);
    else highlighted = escapeHtml(token.content);
    if (highlighted.indexOf("<pre") === 0) return highlighted + "\n";
    if (info) {
      const i = token.attrIndex("class");
      const tmpAttrs = token.attrs ? token.attrs.slice() : [];
      if (i < 0) tmpAttrs.push(["class", `${options.langPrefix}${langName}`]);
      else {
        tmpAttrs[i] = [tmpAttrs[i][0], tmpAttrs[i][1]];
        tmpAttrs[i][1] += ` ${options.langPrefix}${langName}`;
      }
      const tmpToken = { attrs: tmpAttrs };
      return `<pre><code${slf.renderAttrs(tmpToken)}>${highlighted}</code></pre>
`;
    }
    return `<pre><code${slf.renderAttrs(token)}>${highlighted}</code></pre>
`;
  };
  default_rules.image = function(tokens, idx, options, env, slf) {
    const token = tokens[idx];
    token.attrs[token.attrIndex("alt")][1] = slf.renderInlineAsText(token.children, options, env);
    return slf.renderToken(tokens, idx, options);
  };
  default_rules.hardbreak = function(tokens, idx, options) {
    return options.xhtmlOut ? "<br />\n" : "<br>\n";
  };
  default_rules.softbreak = function(tokens, idx, options) {
    return options.breaks ? options.xhtmlOut ? "<br />\n" : "<br>\n" : "\n";
  };
  default_rules.text = function(tokens, idx) {
    return escapeHtml(tokens[idx].content);
  };
  default_rules.html_block = function(tokens, idx) {
    return tokens[idx].content;
  };
  default_rules.html_inline = function(tokens, idx) {
    return tokens[idx].content;
  };
  var Renderer = class {
    constructor() {
      _defineProperty(
        this,
        /**
        * Contains render rules for tokens. Can be updated and extended.
        *
        * See [source code](https://github.com/markdown-it/markdown-it/blob/master/src/renderer.ts)
        * for more details and examples.
        *
        * @example Custom render rules
        * ```javascript
        * import MarkdownIt from 'markdown-it'
        * const md = new MarkdownIt()
        *
        * md.renderer.rules.strong_open  = function () { return '<b>'; };
        * md.renderer.rules.strong_close = function () { return '</b>'; };
        *
        * const result = md.renderInline(...);
        * ```
        *
        * @example Each rule is called as independent static function with fixed signature
        * ```javascript
        * function my_token_render(tokens, idx, options, env, renderer) {
        *   // ...
        *   return renderedHTML;
        * }
        * ```
        */
        "rules",
        Object.assign({}, default_rules)
      );
    }
    /**
    * Render token attributes to string.
    */
    renderAttrs(token) {
      let i, l, result;
      if (!token.attrs) return "";
      result = "";
      for (i = 0, l = token.attrs.length; i < l; i++) result += ` ${escapeHtml(token.attrs[i][0])}="${escapeHtml(String(token.attrs[i][1]))}"`;
      return result;
    }
    /**
    * Default token renderer. Can be overriden by custom function
    * in {@link Renderer.rules}.
    */
    renderToken(tokens, idx, options) {
      const token = tokens[idx];
      let result = "";
      if (token.hidden) return "";
      let prev = idx - 1;
      while (prev >= 0 && tokens[prev].hidden && tokens[prev].nesting === 0) prev--;
      if (token.block && token.nesting !== -1 && prev >= 0 && tokens[prev].hidden && tokens[prev].nesting === -1) result += "\n";
      result += (token.nesting === -1 ? "</" : "<") + token.tag;
      result += this.renderAttrs(token);
      if (token.nesting === 0 && options.xhtmlOut) result += " /";
      let needLf = false;
      if (token.block) {
        needLf = true;
        if (token.nesting === 1) {
          let next = idx + 1;
          while (next < tokens.length && tokens[next].hidden && tokens[next].nesting === 0) next++;
          if (next < tokens.length) {
            const nextToken = tokens[next];
            if (nextToken.type === "inline" || nextToken.hidden) needLf = false;
            else if (nextToken.nesting === -1 && nextToken.tag === token.tag) needLf = false;
          }
        }
      }
      result += needLf ? ">\n" : ">";
      return result;
    }
    /**
    * The same as {@link Renderer.render}, but for single token of `inline` type.
    */
    renderInline(tokens, options, env) {
      let result = "";
      const rules = this.rules;
      for (let i = 0, len = tokens.length; i < len; i++) {
        const type = tokens[i].type;
        if (typeof rules[type] !== "undefined") result += rules[type](tokens, i, options, env, this);
        else result += this.renderToken(tokens, i, options);
      }
      return result;
    }
    /**
    * Special kludge for image `alt` attributes to conform CommonMark spec.
    * Don't try to use it! Spec requires to show `alt` content with stripped markup,
    * instead of simple escaping.
    */
    renderInlineAsText(tokens, options, env) {
      let result = "";
      for (let i = 0, len = tokens.length; i < len; i++) switch (tokens[i].type) {
        case "text":
        case "code_inline":
          result += tokens[i].content;
          break;
        case "image":
          result += this.renderInlineAsText(tokens[i].children, options, env);
          break;
        case "html_inline":
        case "html_block":
          result += tokens[i].content;
          break;
        case "softbreak":
        case "hardbreak":
          result += "\n";
      }
      return result;
    }
    /**
    * Takes token stream and generates HTML. Probably, you will never need to call
    * this method directly.
    */
    render(tokens, options, env) {
      let result = "";
      const rules = this.rules;
      for (let i = 0, len = tokens.length; i < len; i++) {
        const type = tokens[i].type;
        if (type === "inline") result += this.renderInline(tokens[i].children, options, env);
        else if (typeof rules[type] !== "undefined") result += rules[type](tokens, i, options, env, this);
        else result += this.renderToken(tokens, i, options);
      }
      return result;
    }
  };
  var StateCore = class {
    constructor(src, md2, env) {
      _defineProperty(this, "tokens", []);
      _defineProperty(this, "inlineMode", false);
      _defineProperty(this, "Token", Token);
      this.src = src;
      this.env = env;
      this.md = md2;
    }
  };
  var UNNORMALIZED_NEWLINE_RE = /\r\n?/g;
  var NULL_RE = /\0/g;
  function normalize(state2) {
    let str;
    str = state2.src.replace(UNNORMALIZED_NEWLINE_RE, "\n");
    str = str.replace(NULL_RE, "\uFFFD");
    state2.src = str;
  }
  function block(state2) {
    let token;
    if (state2.inlineMode) {
      token = new state2.Token("inline", "", 0);
      token.content = state2.src;
      token.map = [0, 1];
      token.children = [];
      state2.tokens.push(token);
    } else state2.md.block.parse(state2.src, state2.md, state2.env, state2.tokens);
  }
  function strip_references(state2) {
    const tokens = state2.tokens;
    let last = 0;
    for (let curr = 0; curr < tokens.length; curr++) {
      if (tokens[curr].type === "reference_definition") continue;
      if (curr !== last) tokens[last] = tokens[curr];
      last++;
    }
    if (tokens.length !== last) tokens.length = last;
  }
  function inline(state2) {
    const tokens = state2.tokens;
    for (let i = 0, l = tokens.length; i < l; i++) {
      const tok = tokens[i];
      if (tok.type === "inline") state2.md.inline.parse(tok.content, state2.md, state2.env, tok.children);
    }
  }
  function isLinkOpen$1(str) {
    return /^<a[>\s]/i.test(str);
  }
  function isLinkClose$1(str) {
    return /^<\/a\s*>/i.test(str);
  }
  function linkify$1(state2) {
    const blockTokens = state2.tokens;
    if (!state2.md.options.linkify) return;
    for (let j = 0, l = blockTokens.length; j < l; j++) {
      if (blockTokens[j].type !== "inline" || !state2.md.linkify.test(blockTokens[j].content)) continue;
      const tokens = blockTokens[j].children;
      const replacements = [];
      let htmlLinkLevel = 0;
      for (let i = tokens.length - 1; i >= 0; i--) {
        const currentToken = tokens[i];
        if (currentToken.type === "link_close") {
          i--;
          while (tokens[i].level !== currentToken.level && tokens[i].type !== "link_open") i--;
          continue;
        }
        if (currentToken.type === "html_inline") {
          if (isLinkOpen$1(currentToken.content) && htmlLinkLevel > 0) htmlLinkLevel--;
          if (isLinkClose$1(currentToken.content)) htmlLinkLevel++;
        }
        if (htmlLinkLevel > 0) continue;
        if (currentToken.type === "text" && state2.md.linkify.test(currentToken.content)) {
          const text2 = currentToken.content;
          let links = state2.md.linkify.match(text2);
          const nodes = [];
          let level = currentToken.level;
          let lastPos = 0;
          if (links.length > 0 && links[0].index === 0 && i > 0 && tokens[i - 1].type === "text_special") links = links.slice(1);
          for (let ln = 0; ln < links.length; ln++) {
            const url = links[ln].url;
            const fullUrl = state2.md.normalizeLink(url);
            if (!state2.md.validateLink(fullUrl)) continue;
            let urlText = links[ln].text;
            if (!links[ln].schema) urlText = state2.md.normalizeLinkText(`http://${urlText}`).replace(/^http:\/\//, "");
            else if (links[ln].schema === "mailto:" && !/^mailto:/i.test(urlText)) urlText = state2.md.normalizeLinkText(`mailto:${urlText}`).replace(/^mailto:/, "");
            else urlText = state2.md.normalizeLinkText(urlText);
            const pos = links[ln].index;
            if (pos > lastPos) {
              const token = new state2.Token("text", "", 0);
              token.content = text2.slice(lastPos, pos);
              token.level = level;
              nodes.push(token);
            }
            const token_o = new state2.Token("link_open", "a", 1);
            token_o.attrs = [["href", fullUrl]];
            token_o.level = level++;
            token_o.markup = "linkify";
            token_o.info = "auto";
            nodes.push(token_o);
            const token_t = new state2.Token("text", "", 0);
            token_t.content = urlText;
            token_t.level = level;
            nodes.push(token_t);
            const token_c = new state2.Token("link_close", "a", -1);
            token_c.level = --level;
            token_c.markup = "linkify";
            token_c.info = "auto";
            nodes.push(token_c);
            lastPos = links[ln].lastIndex;
          }
          if (lastPos < text2.length) {
            const token = new state2.Token("text", "", 0);
            token.content = text2.slice(lastPos);
            token.level = level;
            nodes.push(token);
          }
          replacements.push({
            index: i,
            nodes
          });
        }
      }
      if (replacements.length > 0) {
        let newTokensLength = tokens.length;
        for (const replacement of replacements) newTokensLength += replacement.nodes.length - 1;
        const newTokens = new Array(newTokensLength);
        let replacementIndex = 0;
        let newTokenIndex = 0;
        replacements.reverse();
        for (let i = 0; i < tokens.length; i++) {
          const replacement = replacements[replacementIndex];
          if ((replacement === null || replacement === void 0 ? void 0 : replacement.index) === i) {
            for (const node of replacement.nodes) newTokens[newTokenIndex++] = node;
            replacementIndex++;
          } else newTokens[newTokenIndex++] = tokens[i];
        }
        blockTokens[j].children = newTokens;
      }
    }
  }
  var RARE_RE = /\+-|\.\.|\?\?\?\?|!!!!|,,|--/;
  var SCOPED_ABBR_TEST_RE = /\((c|tm|r)\)/i;
  var SCOPED_ABBR_RE = /\((c|tm|r)\)/gi;
  var SCOPED_ABBR = {
    c: "\xA9",
    r: "\xAE",
    tm: "\u2122"
  };
  function replaceFn(match, name) {
    return SCOPED_ABBR[name.toLowerCase()];
  }
  function replace_scoped(inlineTokens) {
    let inside_autolink = 0;
    for (let i = inlineTokens.length - 1; i >= 0; i--) {
      const token = inlineTokens[i];
      if (token.type === "text" && !inside_autolink) token.content = token.content.replace(SCOPED_ABBR_RE, replaceFn);
      if (token.type === "link_open" && token.info === "auto") inside_autolink--;
      if (token.type === "link_close" && token.info === "auto") inside_autolink++;
    }
  }
  function replace_rare(inlineTokens) {
    let inside_autolink = 0;
    for (let i = inlineTokens.length - 1; i >= 0; i--) {
      const token = inlineTokens[i];
      if (token.type === "text" && !inside_autolink) {
        if (RARE_RE.test(token.content)) token.content = token.content.replace(/\+-/g, "\xB1").replace(/\.{2,}/g, "\u2026").replace(/([?!])…/g, "$1..").replace(/([?!]){4,}/g, "$1$1$1").replace(/,{2,}/g, ",").replace(/(^|[^-])---(?=[^-]|$)/gm, "$1\u2014").replace(/(^|\s)--(?=\s|$)/gm, "$1\u2013").replace(/(^|[^-\s])--(?=[^-\s]|$)/gm, "$1\u2013");
      }
      if (token.type === "link_open" && token.info === "auto") inside_autolink--;
      if (token.type === "link_close" && token.info === "auto") inside_autolink++;
    }
  }
  function replace(state2) {
    let blkIdx;
    if (!state2.md.options.typographer) return;
    for (blkIdx = state2.tokens.length - 1; blkIdx >= 0; blkIdx--) {
      if (state2.tokens[blkIdx].type !== "inline") continue;
      if (SCOPED_ABBR_TEST_RE.test(state2.tokens[blkIdx].content)) replace_scoped(state2.tokens[blkIdx].children);
      if (RARE_RE.test(state2.tokens[blkIdx].content)) replace_rare(state2.tokens[blkIdx].children);
    }
  }
  var QUOTE_TEST_RE = /['"]/;
  var QUOTE_RE = /['"]/g;
  var APOSTROPHE = "\u2019";
  var MAX_OPENERS = 1e3;
  function truncateStack(stack, heads, length) {
    while (stack.length > length) {
      const item = stack.pop();
      if (item.isSingleQuote) heads.single = item.prevSameQuoteIdx;
      else heads.double = item.prevSameQuoteIdx;
    }
  }
  function addReplacement(replacements, tokenIdx, pos, ch) {
    if (!replacements[tokenIdx]) replacements[tokenIdx] = [];
    replacements[tokenIdx].push({
      pos,
      ch
    });
  }
  function applyReplacements(str, replacements) {
    let result = "";
    let lastPos = 0;
    replacements.sort((a, b) => a.pos - b.pos);
    for (let i = 0; i < replacements.length; i++) {
      const replacement = replacements[i];
      result += str.slice(lastPos, replacement.pos) + replacement.ch;
      lastPos = replacement.pos + 1;
    }
    return result + str.slice(lastPos);
  }
  function process_inlines(tokens, state2) {
    let j;
    const stack = [];
    const heads = {
      single: -1,
      double: -1
    };
    const replacements = {};
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const thisLevel = tokens[i].level;
      for (j = stack.length - 1; j >= 0; j--) if (stack[j].level <= thisLevel) break;
      truncateStack(stack, heads, j + 1);
      if (token.type !== "text") continue;
      const text2 = token.content;
      let pos = 0;
      const max = text2.length;
      OUTER: while (pos < max) {
        QUOTE_RE.lastIndex = pos;
        const t = QUOTE_RE.exec(text2);
        if (!t) break;
        let canOpen = true;
        let canClose = true;
        pos = t.index + 1;
        const isSingle = t[0] === "'";
        let lastChar = 32;
        if (t.index - 1 >= 0) lastChar = text2.charCodeAt(t.index - 1);
        else for (j = i - 1; j >= 0; j--) {
          if (tokens[j].type === "softbreak" || tokens[j].type === "hardbreak") break;
          if (!tokens[j].content) continue;
          lastChar = tokens[j].content.charCodeAt(tokens[j].content.length - 1);
          break;
        }
        let nextChar = 32;
        if (pos < max) nextChar = text2.charCodeAt(pos);
        else for (j = i + 1; j < tokens.length; j++) {
          if (tokens[j].type === "softbreak" || tokens[j].type === "hardbreak") break;
          if (!tokens[j].content) continue;
          nextChar = tokens[j].content.charCodeAt(0);
          break;
        }
        const isLastPunctChar = isMdAsciiPunct(lastChar) || isPunctCharCode(lastChar);
        const isNextPunctChar = isMdAsciiPunct(nextChar) || isPunctCharCode(nextChar);
        const isLastWhiteSpace = isWhiteSpace(lastChar);
        const isNextWhiteSpace = isWhiteSpace(nextChar);
        if (isNextWhiteSpace) canOpen = false;
        else if (isNextPunctChar) {
          if (!(isLastWhiteSpace || isLastPunctChar)) canOpen = false;
        }
        if (isLastWhiteSpace) canClose = false;
        else if (isLastPunctChar) {
          if (!(isNextWhiteSpace || isNextPunctChar)) canClose = false;
        }
        if (nextChar === 34 && t[0] === '"') {
          if (lastChar >= 48 && lastChar <= 57) canClose = canOpen = false;
        }
        if (canOpen && canClose) {
          canOpen = isLastPunctChar;
          canClose = isNextPunctChar;
        }
        if (!canOpen && !canClose) {
          if (isSingle) addReplacement(replacements, i, t.index, APOSTROPHE);
          continue;
        }
        if (canClose) {
          j = isSingle ? heads.single : heads.double;
          if (j >= 0 && stack[j].level === thisLevel) {
            const item = stack[j];
            let openQuote;
            let closeQuote;
            if (isSingle) {
              openQuote = state2.md.options.quotes[2];
              closeQuote = state2.md.options.quotes[3];
            } else {
              openQuote = state2.md.options.quotes[0];
              closeQuote = state2.md.options.quotes[1];
            }
            addReplacement(replacements, i, t.index, closeQuote);
            addReplacement(replacements, item.tokenIdx, item.contentPos, openQuote);
            truncateStack(stack, heads, j);
            continue OUTER;
          }
        }
        if (canOpen) {
          if (stack.length >= MAX_OPENERS) return;
          stack.push({
            tokenIdx: i,
            contentPos: t.index,
            isSingleQuote: isSingle,
            level: thisLevel,
            prevSameQuoteIdx: isSingle ? heads.single : heads.double
          });
          if (isSingle) heads.single = stack.length - 1;
          else heads.double = stack.length - 1;
        } else if (canClose && isSingle) addReplacement(replacements, i, t.index, APOSTROPHE);
      }
    }
    Object.keys(replacements).forEach(function(tokenIdx) {
      const idx = Number(tokenIdx);
      tokens[idx].content = applyReplacements(tokens[idx].content, replacements[tokenIdx]);
    });
  }
  function smartquotes(state2) {
    if (!state2.md.options.typographer) return;
    for (let blkIdx = state2.tokens.length - 1; blkIdx >= 0; blkIdx--) {
      if (state2.tokens[blkIdx].type !== "inline" || !QUOTE_TEST_RE.test(state2.tokens[blkIdx].content)) continue;
      process_inlines(state2.tokens[blkIdx].children, state2);
    }
  }
  function join_alt(tokens) {
    let curr, last;
    const max = tokens.length;
    for (curr = 0; curr < max; curr++) if (tokens[curr].type === "text_special") tokens[curr].type = "text";
    for (curr = last = 0; curr < max; curr++) if (tokens[curr].type === "text" && curr + 1 < max && tokens[curr + 1].type === "text") tokens[curr + 1].content = tokens[curr].content + tokens[curr + 1].content;
    else {
      if (curr !== last) tokens[last] = tokens[curr];
      last++;
    }
    if (curr !== last) tokens.length = last;
  }
  function text_join(state2) {
    let curr, last;
    const blockTokens = state2.tokens;
    const l = blockTokens.length;
    for (let j = 0; j < l; j++) {
      if (blockTokens[j].type !== "inline") continue;
      const tokens = blockTokens[j].children;
      const max = tokens.length;
      for (curr = 0; curr < max; curr++) {
        if (tokens[curr].type === "text_special") tokens[curr].type = "text";
        if (tokens[curr].children) join_alt(tokens[curr].children);
      }
      for (curr = last = 0; curr < max; curr++) if (tokens[curr].type === "text" && curr + 1 < max && tokens[curr + 1].type === "text") tokens[curr + 1].content = tokens[curr].content + tokens[curr + 1].content;
      else {
        if (curr !== last) tokens[last] = tokens[curr];
        last++;
      }
      if (curr !== last) tokens.length = last;
    }
  }
  var _rules$2 = [
    ["normalize", normalize],
    ["block", block],
    ["strip_references", strip_references],
    ["inline", inline],
    ["linkify", linkify$1],
    ["replacements", replace],
    ["smartquotes", smartquotes],
    ["text_join", text_join]
  ];
  var ParserCore = class {
    constructor() {
      _defineProperty(
        this,
        /**
        * {@link Ruler} instance. Keep configuration of core rules.
        */
        "ruler",
        new Ruler()
      );
      _defineProperty(this, "State", StateCore);
      for (let i = 0; i < _rules$2.length; i++) this.ruler.push(_rules$2[i][0], _rules$2[i][1]);
    }
    /**
    * Executes core chain rules.
    */
    process(state2) {
      const rules = this.ruler.getRules("");
      for (let i = 0, l = rules.length; i < l; i++) rules[i](state2);
    }
  };
  var StateBlock = class {
    constructor(src, md2, env, tokens) {
      _defineProperty(this, "bMarks", []);
      _defineProperty(this, "eMarks", []);
      _defineProperty(this, "tShift", []);
      _defineProperty(this, "sCount", []);
      _defineProperty(this, "bsCount", []);
      _defineProperty(this, "blkIndent", 0);
      _defineProperty(this, "line", 0);
      _defineProperty(this, "lineMax", 0);
      _defineProperty(this, "tight", false);
      _defineProperty(this, "listIndent", -1);
      _defineProperty(this, "parentType", "root");
      _defineProperty(this, "level", 0);
      _defineProperty(this, "Token", Token);
      this.src = src;
      this.md = md2;
      this.env = env;
      this.tokens = tokens;
      const s = this.src;
      for (let start = 0, pos = 0, indent = 0, offset = 0, len = s.length, indent_found = false; pos < len; pos++) {
        const ch = s.charCodeAt(pos);
        if (!indent_found) {
          if (isSpace(ch)) {
            indent++;
            if (ch === 9) offset += 4 - offset % 4;
            else offset++;
            continue;
          } else indent_found = true;
        }
        if (ch === 10 || pos === len - 1) {
          if (ch !== 10) pos++;
          this.bMarks.push(start);
          this.eMarks.push(pos);
          this.tShift.push(indent);
          this.sCount.push(offset);
          this.bsCount.push(0);
          indent_found = false;
          indent = 0;
          offset = 0;
          start = pos + 1;
        }
      }
      this.bMarks.push(s.length);
      this.eMarks.push(s.length);
      this.tShift.push(0);
      this.sCount.push(0);
      this.bsCount.push(0);
      this.lineMax = this.bMarks.length - 1;
    }
    push(type, tag, nesting) {
      const token = new Token(type, tag, nesting);
      token.block = true;
      if (nesting < 0) this.level--;
      token.level = this.level;
      if (nesting > 0) this.level++;
      this.tokens.push(token);
      return token;
    }
    isEmpty(line) {
      return this.bMarks[line] + this.tShift[line] >= this.eMarks[line];
    }
    skipEmptyLines(from) {
      for (let max = this.lineMax; from < max; from++) if (this.bMarks[from] + this.tShift[from] < this.eMarks[from]) break;
      return from;
    }
    skipSpaces(pos) {
      for (let max = this.src.length; pos < max; pos++) if (!isSpace(this.src.charCodeAt(pos))) break;
      return pos;
    }
    skipSpacesBack(pos, min) {
      if (pos <= min) return pos;
      while (pos > min) if (!isSpace(this.src.charCodeAt(--pos))) return pos + 1;
      return pos;
    }
    skipChars(pos, code2) {
      for (let max = this.src.length; pos < max; pos++) if (this.src.charCodeAt(pos) !== code2) break;
      return pos;
    }
    skipCharsBack(pos, code2, min) {
      if (pos <= min) return pos;
      while (pos > min) if (code2 !== this.src.charCodeAt(--pos)) return pos + 1;
      return pos;
    }
    getLines(begin, end, indent, keepLastLF) {
      if (begin >= end) return "";
      const queue = new Array(end - begin);
      for (let i = 0, line = begin; line < end; line++, i++) {
        let lineIndent = 0;
        const lineStart = this.bMarks[line];
        let first = lineStart;
        let last;
        if (line + 1 < end || keepLastLF) last = this.eMarks[line] + 1;
        else last = this.eMarks[line];
        while (first < last && lineIndent < indent) {
          const ch = this.src.charCodeAt(first);
          if (isSpace(ch)) {
            if (ch === 9) lineIndent += 4 - (lineIndent + this.bsCount[line]) % 4;
            else lineIndent++;
          } else if (first - lineStart < this.tShift[line]) lineIndent++;
          else break;
          first++;
        }
        if (lineIndent > indent) queue[i] = new Array(lineIndent - indent + 1).join(" ") + this.src.slice(first, last);
        else queue[i] = this.src.slice(first, last);
      }
      return queue.join("");
    }
  };
  var MAX_AUTOCOMPLETED_CELLS = 65536;
  function getLine(state2, line) {
    const pos = state2.bMarks[line] + state2.tShift[line];
    const max = state2.eMarks[line];
    return state2.src.slice(pos, max);
  }
  function escapedSplit(str) {
    const result = [];
    const max = str.length;
    let pos = 0;
    let ch = str.charCodeAt(pos);
    let isEscaped = false;
    let lastPos = 0;
    let current = "";
    while (pos < max) {
      if (ch === 124) {
        if (!isEscaped) {
          result.push(current + str.substring(lastPos, pos));
          current = "";
          lastPos = pos + 1;
        } else {
          current += str.substring(lastPos, pos - 1);
          lastPos = pos;
        }
      }
      isEscaped = ch === 92;
      pos++;
      ch = str.charCodeAt(pos);
    }
    result.push(current + str.substring(lastPos));
    return result;
  }
  function table(state2, startLine, endLine, silent) {
    if (startLine + 2 > endLine) return false;
    let nextLine = startLine + 1;
    if (state2.sCount[nextLine] < state2.blkIndent) return false;
    if (state2.sCount[nextLine] - state2.blkIndent >= 4) return false;
    let pos = state2.bMarks[nextLine] + state2.tShift[nextLine];
    if (pos >= state2.eMarks[nextLine]) return false;
    const firstCh = state2.src.charCodeAt(pos++);
    if (firstCh !== 124 && firstCh !== 45 && firstCh !== 58) return false;
    if (pos >= state2.eMarks[nextLine]) return false;
    const secondCh = state2.src.charCodeAt(pos++);
    if (secondCh !== 124 && secondCh !== 45 && secondCh !== 58 && !isSpace(secondCh)) return false;
    if (firstCh === 45 && isSpace(secondCh)) return false;
    while (pos < state2.eMarks[nextLine]) {
      const ch = state2.src.charCodeAt(pos);
      if (ch !== 124 && ch !== 45 && ch !== 58 && !isSpace(ch)) return false;
      pos++;
    }
    let lineText = getLine(state2, startLine + 1);
    let columns = lineText.split("|");
    const aligns = [];
    for (let i = 0; i < columns.length; i++) {
      const t = columns[i].trim();
      if (!t) {
        if (i === 0 || i === columns.length - 1) continue;
        else return false;
      }
      if (!/^:?-+:?$/.test(t)) return false;
      if (t.charCodeAt(t.length - 1) === 58) aligns.push(t.charCodeAt(0) === 58 ? "center" : "right");
      else if (t.charCodeAt(0) === 58) aligns.push("left");
      else aligns.push("");
    }
    lineText = getLine(state2, startLine).trim();
    if (lineText.indexOf("|") === -1) return false;
    if (state2.sCount[startLine] - state2.blkIndent >= 4) return false;
    columns = escapedSplit(lineText);
    if (columns.length && columns[0] === "") columns.shift();
    if (columns.length && columns[columns.length - 1] === "") columns.pop();
    const columnCount = columns.length;
    if (columnCount === 0 || columnCount !== aligns.length) return false;
    if (silent) return true;
    const oldParentType = state2.parentType;
    state2.parentType = "table";
    const terminatorRules = state2.md.block.ruler.getRules("blockquote");
    const token_to = state2.push("table_open", "table", 1);
    const tableLines = [startLine, 0];
    token_to.map = tableLines;
    const token_tho = state2.push("thead_open", "thead", 1);
    token_tho.map = [startLine, startLine + 1];
    const token_htro = state2.push("tr_open", "tr", 1);
    token_htro.map = [startLine, startLine + 1];
    for (let i = 0; i < columns.length; i++) {
      const token_ho = state2.push("th_open", "th", 1);
      if (aligns[i]) token_ho.attrs = [["style", `text-align:${aligns[i]}`]];
      const token_il = state2.push("inline", "", 0);
      token_il.content = columns[i].trim();
      token_il.children = [];
      state2.push("th_close", "th", -1);
    }
    state2.push("tr_close", "tr", -1);
    state2.push("thead_close", "thead", -1);
    let tbodyLines;
    let autocompletedCells = 0;
    for (nextLine = startLine + 2; nextLine < endLine; nextLine++) {
      if (state2.sCount[nextLine] < state2.blkIndent) break;
      let terminate = false;
      for (let i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state2, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
      if (terminate) break;
      lineText = getLine(state2, nextLine).trim();
      if (!lineText) break;
      if (state2.sCount[nextLine] - state2.blkIndent >= 4) break;
      columns = escapedSplit(lineText);
      if (columns.length && columns[0] === "") columns.shift();
      if (columns.length && columns[columns.length - 1] === "") columns.pop();
      autocompletedCells += columnCount - columns.length;
      if (autocompletedCells > MAX_AUTOCOMPLETED_CELLS) break;
      if (nextLine === startLine + 2) {
        const token_tbo = state2.push("tbody_open", "tbody", 1);
        token_tbo.map = tbodyLines = [startLine + 2, 0];
      }
      const token_tro = state2.push("tr_open", "tr", 1);
      token_tro.map = [nextLine, nextLine + 1];
      for (let i = 0; i < columnCount; i++) {
        const token_tdo = state2.push("td_open", "td", 1);
        if (aligns[i]) token_tdo.attrs = [["style", `text-align:${aligns[i]}`]];
        const token_il = state2.push("inline", "", 0);
        token_il.content = columns[i] ? columns[i].trim() : "";
        token_il.children = [];
        state2.push("td_close", "td", -1);
      }
      state2.push("tr_close", "tr", -1);
    }
    if (tbodyLines) {
      state2.push("tbody_close", "tbody", -1);
      tbodyLines[1] = nextLine;
    }
    state2.push("table_close", "table", -1);
    tableLines[1] = nextLine;
    state2.parentType = oldParentType;
    state2.line = nextLine;
    return true;
  }
  function code(state2, startLine, endLine) {
    if (state2.sCount[startLine] - state2.blkIndent < 4) return false;
    let nextLine = startLine + 1;
    let last = nextLine;
    while (nextLine < endLine) {
      if (state2.isEmpty(nextLine)) {
        nextLine++;
        continue;
      }
      if (state2.sCount[nextLine] - state2.blkIndent >= 4) {
        nextLine++;
        last = nextLine;
        continue;
      }
      break;
    }
    state2.line = last;
    const token = state2.push("code_block", "code", 0);
    token.content = state2.getLines(startLine, last, 4 + state2.blkIndent, false) + "\n";
    token.map = [startLine, state2.line];
    return true;
  }
  function fence(state2, startLine, endLine, silent) {
    let pos = state2.bMarks[startLine] + state2.tShift[startLine];
    let max = state2.eMarks[startLine];
    if (state2.sCount[startLine] - state2.blkIndent >= 4) return false;
    if (pos + 3 > max) return false;
    const marker = state2.src.charCodeAt(pos);
    if (marker !== 126 && marker !== 96) return false;
    let mem = pos;
    pos = state2.skipChars(pos, marker);
    let len = pos - mem;
    if (len < 3) return false;
    const markup = state2.src.slice(mem, pos);
    const params = state2.src.slice(pos, max);
    if (marker === 96) {
      if (params.indexOf(String.fromCharCode(marker)) >= 0) return false;
    }
    if (silent) return true;
    let nextLine = startLine;
    let haveEndMarker = false;
    for (; ; ) {
      nextLine++;
      if (nextLine >= endLine) break;
      pos = mem = state2.bMarks[nextLine] + state2.tShift[nextLine];
      max = state2.eMarks[nextLine];
      if (pos < max && state2.sCount[nextLine] < state2.blkIndent) break;
      if (state2.src.charCodeAt(pos) !== marker) continue;
      if (state2.sCount[nextLine] - state2.blkIndent >= 4) continue;
      pos = state2.skipChars(pos, marker);
      if (pos - mem < len) continue;
      pos = state2.skipSpaces(pos);
      if (pos < max) continue;
      haveEndMarker = true;
      break;
    }
    len = state2.sCount[startLine];
    state2.line = nextLine + (haveEndMarker ? 1 : 0);
    const token = state2.push("fence", "code", 0);
    token.info = params;
    token.content = state2.getLines(startLine + 1, nextLine, len, true);
    token.markup = markup;
    token.map = [startLine, state2.line];
    return true;
  }
  function blockquote(state2, startLine, endLine, silent) {
    let pos = state2.bMarks[startLine] + state2.tShift[startLine];
    let max = state2.eMarks[startLine];
    const oldLineMax = state2.lineMax;
    if (state2.sCount[startLine] - state2.blkIndent >= 4) return false;
    if (state2.src.charCodeAt(pos) !== 62) return false;
    if (silent) return true;
    const oldBMarks = [];
    const oldBSCount = [];
    const oldSCount = [];
    const oldTShift = [];
    const terminatorRules = state2.md.block.ruler.getRules("blockquote");
    const oldParentType = state2.parentType;
    state2.parentType = "blockquote";
    let lastLineEmpty = false;
    let nextLine;
    for (nextLine = startLine; nextLine < endLine; nextLine++) {
      const isOutdented = state2.sCount[nextLine] < state2.blkIndent;
      pos = state2.bMarks[nextLine] + state2.tShift[nextLine];
      max = state2.eMarks[nextLine];
      if (pos >= max) break;
      if (state2.src.charCodeAt(pos++) === 62 && !isOutdented) {
        let initial = state2.sCount[nextLine] + 1;
        let spaceAfterMarker;
        let adjustTab;
        if (state2.src.charCodeAt(pos) === 32) {
          pos++;
          initial++;
          adjustTab = false;
          spaceAfterMarker = true;
        } else if (state2.src.charCodeAt(pos) === 9) {
          spaceAfterMarker = true;
          if ((state2.bsCount[nextLine] + initial) % 4 === 3) {
            pos++;
            initial++;
            adjustTab = false;
          } else adjustTab = true;
        } else spaceAfterMarker = false;
        let offset = initial;
        oldBMarks.push(state2.bMarks[nextLine]);
        state2.bMarks[nextLine] = pos;
        while (pos < max) {
          const ch = state2.src.charCodeAt(pos);
          if (isSpace(ch)) {
            if (ch === 9) offset += 4 - (offset + state2.bsCount[nextLine] + (adjustTab ? 1 : 0)) % 4;
            else offset++;
          } else break;
          pos++;
        }
        lastLineEmpty = pos >= max;
        oldBSCount.push(state2.bsCount[nextLine]);
        state2.bsCount[nextLine] = state2.sCount[nextLine] + 1 + (spaceAfterMarker ? 1 : 0);
        oldSCount.push(state2.sCount[nextLine]);
        state2.sCount[nextLine] = offset - initial;
        oldTShift.push(state2.tShift[nextLine]);
        state2.tShift[nextLine] = pos - state2.bMarks[nextLine];
        continue;
      }
      if (lastLineEmpty) break;
      let terminate = false;
      for (let i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state2, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
      if (terminate) {
        state2.lineMax = nextLine;
        if (state2.blkIndent !== 0) {
          oldBMarks.push(state2.bMarks[nextLine]);
          oldBSCount.push(state2.bsCount[nextLine]);
          oldTShift.push(state2.tShift[nextLine]);
          oldSCount.push(state2.sCount[nextLine]);
          state2.sCount[nextLine] -= state2.blkIndent;
        }
        break;
      }
      oldBMarks.push(state2.bMarks[nextLine]);
      oldBSCount.push(state2.bsCount[nextLine]);
      oldTShift.push(state2.tShift[nextLine]);
      oldSCount.push(state2.sCount[nextLine]);
      state2.sCount[nextLine] = -1;
    }
    const oldIndent = state2.blkIndent;
    state2.blkIndent = 0;
    const token_o = state2.push("blockquote_open", "blockquote", 1);
    token_o.markup = ">";
    const lines = [startLine, 0];
    token_o.map = lines;
    state2.md.block.tokenize(state2, startLine, nextLine);
    const token_c = state2.push("blockquote_close", "blockquote", -1);
    token_c.markup = ">";
    state2.lineMax = oldLineMax;
    state2.parentType = oldParentType;
    lines[1] = state2.line;
    for (let i = 0; i < oldTShift.length; i++) {
      state2.bMarks[i + startLine] = oldBMarks[i];
      state2.tShift[i + startLine] = oldTShift[i];
      state2.sCount[i + startLine] = oldSCount[i];
      state2.bsCount[i + startLine] = oldBSCount[i];
    }
    state2.blkIndent = oldIndent;
    return true;
  }
  function hr(state2, startLine, endLine, silent) {
    const max = state2.eMarks[startLine];
    if (state2.sCount[startLine] - state2.blkIndent >= 4) return false;
    let pos = state2.bMarks[startLine] + state2.tShift[startLine];
    const marker = state2.src.charCodeAt(pos++);
    if (marker !== 42 && marker !== 45 && marker !== 95) return false;
    let cnt = 1;
    while (pos < max) {
      const ch = state2.src.charCodeAt(pos++);
      if (ch !== marker && !isSpace(ch)) return false;
      if (ch === marker) cnt++;
    }
    if (cnt < 3) return false;
    if (silent) return true;
    state2.line = startLine + 1;
    const token = state2.push("hr", "hr", 0);
    token.map = [startLine, state2.line];
    token.markup = Array(cnt + 1).join(String.fromCharCode(marker));
    return true;
  }
  function skipBulletListMarker(state2, startLine) {
    const max = state2.eMarks[startLine];
    let pos = state2.bMarks[startLine] + state2.tShift[startLine];
    const marker = state2.src.charCodeAt(pos++);
    if (marker !== 42 && marker !== 45 && marker !== 43) return -1;
    if (pos < max) {
      if (!isSpace(state2.src.charCodeAt(pos))) return -1;
    }
    return pos;
  }
  function skipOrderedListMarker(state2, startLine) {
    const start = state2.bMarks[startLine] + state2.tShift[startLine];
    const max = state2.eMarks[startLine];
    let pos = start;
    if (pos + 1 >= max) return -1;
    let ch = state2.src.charCodeAt(pos++);
    if (ch < 48 || ch > 57) return -1;
    for (; ; ) {
      if (pos >= max) return -1;
      ch = state2.src.charCodeAt(pos++);
      if (ch >= 48 && ch <= 57) {
        if (pos - start >= 10) return -1;
        continue;
      }
      if (ch === 41 || ch === 46) break;
      return -1;
    }
    if (pos < max) {
      ch = state2.src.charCodeAt(pos);
      if (!isSpace(ch)) return -1;
    }
    return pos;
  }
  function markTightParagraphs(state2, idx) {
    const level = state2.level + 2;
    for (let i = idx + 2, l = state2.tokens.length - 2; i < l; i++) if (state2.tokens[i].level === level && state2.tokens[i].type === "paragraph_open") {
      state2.tokens[i + 2].hidden = true;
      state2.tokens[i].hidden = true;
      i += 2;
    }
  }
  function list(state2, startLine, endLine, silent) {
    let max, pos, start, token;
    let nextLine = startLine;
    let tight = true;
    if (state2.sCount[nextLine] - state2.blkIndent >= 4) return false;
    if (state2.listIndent >= 0 && state2.sCount[nextLine] - state2.listIndent >= 4 && state2.sCount[nextLine] < state2.blkIndent) return false;
    let isTerminatingParagraph = false;
    if (silent && state2.parentType === "paragraph") {
      if (state2.sCount[nextLine] >= state2.blkIndent) isTerminatingParagraph = true;
    }
    let isOrdered;
    let markerValue;
    let posAfterMarker;
    if ((posAfterMarker = skipOrderedListMarker(state2, nextLine)) >= 0) {
      isOrdered = true;
      start = state2.bMarks[nextLine] + state2.tShift[nextLine];
      markerValue = Number(state2.src.slice(start, posAfterMarker - 1));
      if (isTerminatingParagraph && markerValue !== 1) return false;
    } else if ((posAfterMarker = skipBulletListMarker(state2, nextLine)) >= 0) isOrdered = false;
    else return false;
    if (isTerminatingParagraph) {
      if (state2.skipSpaces(posAfterMarker) >= state2.eMarks[nextLine]) return false;
    }
    if (silent) return true;
    const markerCharCode = state2.src.charCodeAt(posAfterMarker - 1);
    const listTokIdx = state2.tokens.length;
    if (isOrdered) {
      token = state2.push("ordered_list_open", "ol", 1);
      if (markerValue !== 1) token.attrs = [["start", markerValue]];
    } else token = state2.push("bullet_list_open", "ul", 1);
    const listLines = [nextLine, 0];
    token.map = listLines;
    token.markup = String.fromCharCode(markerCharCode);
    let prevEmptyEnd = false;
    const terminatorRules = state2.md.block.ruler.getRules("list");
    const oldParentType = state2.parentType;
    state2.parentType = "list";
    while (nextLine < endLine) {
      pos = posAfterMarker;
      max = state2.eMarks[nextLine];
      const initial = state2.sCount[nextLine] + posAfterMarker - (state2.bMarks[nextLine] + state2.tShift[nextLine]);
      let offset = initial;
      while (pos < max) {
        const ch = state2.src.charCodeAt(pos);
        if (ch === 9) offset += 4 - (offset + state2.bsCount[nextLine]) % 4;
        else if (ch === 32) offset++;
        else break;
        pos++;
      }
      const contentStart = pos;
      let indentAfterMarker;
      if (contentStart >= max) indentAfterMarker = 1;
      else indentAfterMarker = offset - initial;
      if (indentAfterMarker > 4) indentAfterMarker = 1;
      const indent = initial + indentAfterMarker;
      token = state2.push("list_item_open", "li", 1);
      token.markup = String.fromCharCode(markerCharCode);
      const itemLines = [nextLine, 0];
      token.map = itemLines;
      if (isOrdered) token.info = state2.src.slice(start, posAfterMarker - 1);
      const oldTight = state2.tight;
      const oldTShift = state2.tShift[nextLine];
      const oldSCount = state2.sCount[nextLine];
      const oldListIndent = state2.listIndent;
      state2.listIndent = state2.blkIndent;
      state2.blkIndent = indent;
      state2.tight = true;
      state2.tShift[nextLine] = contentStart - state2.bMarks[nextLine];
      state2.sCount[nextLine] = offset;
      if (contentStart >= max && state2.isEmpty(nextLine + 1)) state2.line = Math.min(state2.line + 2, endLine);
      else state2.md.block.tokenize(state2, nextLine, endLine);
      if (!state2.tight || prevEmptyEnd) tight = false;
      prevEmptyEnd = state2.line - nextLine > 1 && state2.isEmpty(state2.line - 1);
      state2.blkIndent = state2.listIndent;
      state2.listIndent = oldListIndent;
      state2.tShift[nextLine] = oldTShift;
      state2.sCount[nextLine] = oldSCount;
      state2.tight = oldTight;
      token = state2.push("list_item_close", "li", -1);
      token.markup = String.fromCharCode(markerCharCode);
      nextLine = state2.line;
      itemLines[1] = nextLine;
      if (nextLine >= endLine) break;
      if (state2.sCount[nextLine] < state2.blkIndent) break;
      if (state2.sCount[nextLine] - state2.blkIndent >= 4) break;
      let terminate = false;
      for (let i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state2, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
      if (terminate) break;
      if (isOrdered) {
        posAfterMarker = skipOrderedListMarker(state2, nextLine);
        if (posAfterMarker < 0) break;
        start = state2.bMarks[nextLine] + state2.tShift[nextLine];
      } else {
        posAfterMarker = skipBulletListMarker(state2, nextLine);
        if (posAfterMarker < 0) break;
      }
      if (markerCharCode !== state2.src.charCodeAt(posAfterMarker - 1)) break;
    }
    if (isOrdered) token = state2.push("ordered_list_close", "ol", -1);
    else token = state2.push("bullet_list_close", "ul", -1);
    token.markup = String.fromCharCode(markerCharCode);
    listLines[1] = nextLine;
    state2.line = nextLine;
    state2.parentType = oldParentType;
    if (tight) markTightParagraphs(state2, listTokIdx);
    return true;
  }
  var MAX_LABEL_LENGTH = 999;
  function countCodePoints(str) {
    let length = str.length;
    for (let i = 0; i < str.length - 1; i++) {
      const high = str.charCodeAt(i);
      if (high < 55296 || high > 56319) continue;
      const low = str.charCodeAt(i + 1);
      if (low >= 56320 && low <= 57343) {
        length--;
        i++;
      }
    }
    return length;
  }
  function lineEnd(state2, line) {
    return Math.min(state2.eMarks[line] + 1, state2.src.length);
  }
  function getNextLinePos(state2, nextLine) {
    const endLine = state2.lineMax;
    if (nextLine >= endLine || state2.isEmpty(nextLine)) return -1;
    let isContinuation = false;
    if (state2.sCount[nextLine] - state2.blkIndent > 3) isContinuation = true;
    if (state2.sCount[nextLine] < 0) isContinuation = true;
    if (!isContinuation) {
      const terminatorRules = state2.md.block.ruler.getRules("reference");
      const oldParentType = state2.parentType;
      state2.parentType = "reference";
      let terminate = false;
      for (let i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state2, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
      state2.parentType = oldParentType;
      if (terminate) return -1;
    }
    return state2.bMarks[nextLine] + state2.tShift[nextLine];
  }
  function reference(state2, startLine, _endLine, silent) {
    const src = state2.src;
    let pos = state2.bMarks[startLine] + state2.tShift[startLine];
    let nextLine = startLine + 1;
    if (state2.sCount[startLine] - state2.blkIndent >= 4) return false;
    if (src.charCodeAt(pos) !== 91) return false;
    let max = lineEnd(state2, startLine);
    let rawLabel = "";
    let labelEnd = -1;
    let segmentStart = ++pos;
    while (pos < max) {
      if (rawLabel.length + pos - segmentStart > MAX_LABEL_LENGTH * 2) return false;
      let ch = src.charCodeAt(pos);
      if (ch === 91) return false;
      if (ch === 93) {
        labelEnd = pos;
        break;
      }
      if (ch === 92) ch = src.charCodeAt(++pos);
      if (ch === 10 && pos < max) {
        const nextPos = getNextLinePos(state2, nextLine);
        if (nextPos < 0) return false;
        rawLabel += src.slice(segmentStart, max);
        pos = segmentStart = nextPos;
        max = lineEnd(state2, nextLine++);
        continue;
      }
      pos++;
    }
    if (labelEnd < 0 || src.charCodeAt(labelEnd + 1) !== 58) return false;
    rawLabel += src.slice(segmentStart, labelEnd);
    if (rawLabel.length > MAX_LABEL_LENGTH && countCodePoints(rawLabel) > MAX_LABEL_LENGTH) return false;
    pos = labelEnd + 2;
    while (pos < max) {
      const ch = src.charCodeAt(pos);
      if (ch === 10) {
        const nextPos = getNextLinePos(state2, nextLine);
        if (nextPos < 0) break;
        pos = nextPos;
        max = lineEnd(state2, nextLine++);
      } else if (isSpace(ch)) pos++;
      else break;
    }
    const destRes = state2.md.helpers.parseLinkDestination(src, pos, max);
    if (!destRes.ok) return false;
    const href = state2.md.normalizeLink(destRes.str);
    if (!state2.md.validateLink(href)) return false;
    pos = destRes.pos;
    const destEndPos = pos;
    const destEndMax = max;
    const destEndLineNo = nextLine;
    while (pos < max) {
      const ch = src.charCodeAt(pos);
      if (ch === 10) {
        const nextPos = getNextLinePos(state2, nextLine);
        if (nextPos < 0) break;
        pos = nextPos;
        max = lineEnd(state2, nextLine++);
      } else if (isSpace(ch)) pos++;
      else break;
    }
    const titleStart = pos;
    let titleRes = state2.md.helpers.parseLinkTitle(src, pos, max);
    while (titleRes.can_continue) {
      const nextPos = getNextLinePos(state2, nextLine);
      if (nextPos < 0) break;
      pos = nextPos;
      max = lineEnd(state2, nextLine++);
      titleRes = state2.md.helpers.parseLinkTitle(src, pos, max, titleRes);
    }
    let title;
    if (titleStart !== destEndPos && titleRes.ok) {
      title = titleRes.str;
      pos = titleRes.pos;
    } else {
      title = "";
      pos = destEndPos;
      max = destEndMax;
      nextLine = destEndLineNo;
    }
    while (pos < max) {
      if (!isSpace(src.charCodeAt(pos))) break;
      pos++;
    }
    if (pos < max && src.charCodeAt(pos) !== 10) {
      if (title) {
        title = "";
        pos = destEndPos;
        max = destEndMax;
        nextLine = destEndLineNo;
        while (pos < max) {
          if (!isSpace(src.charCodeAt(pos))) break;
          pos++;
        }
      }
    }
    if (pos < max && src.charCodeAt(pos) !== 10) return false;
    const label = normalizeReference(rawLabel);
    if (!label) return false;
    if (silent) return true;
    if (typeof state2.env.references === "undefined") state2.env.references = {};
    if (typeof state2.env.references[label] === "undefined") state2.env.references[label] = {
      title,
      href
    };
    const token = state2.push("reference_definition", "", 0);
    token.map = [startLine, nextLine];
    token.hidden = true;
    const meta = /* @__PURE__ */ Object.create(null);
    meta.label = label;
    token.meta = meta;
    state2.line = nextLine;
    return true;
  }
  var html_blocks_default = [
    "address",
    "article",
    "aside",
    "base",
    "basefont",
    "blockquote",
    "body",
    "caption",
    "center",
    "col",
    "colgroup",
    "dd",
    "details",
    "dialog",
    "dir",
    "div",
    "dl",
    "dt",
    "fieldset",
    "figcaption",
    "figure",
    "footer",
    "form",
    "frame",
    "frameset",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "head",
    "header",
    "hr",
    "html",
    "iframe",
    "legend",
    "li",
    "link",
    "main",
    "menu",
    "menuitem",
    "nav",
    "noframes",
    "ol",
    "optgroup",
    "option",
    "p",
    "param",
    "search",
    "section",
    "summary",
    "table",
    "tbody",
    "td",
    "tfoot",
    "th",
    "thead",
    "title",
    "tr",
    "track",
    "ul"
  ];
  var open_tag = `<[A-Za-z][A-Za-z0-9\\-]*(?:\\s+[a-zA-Z_:][a-zA-Z0-9:._-]*(?:\\s*=\\s*(?:[^"'=<>\`\\x00-\\x20]+|'[^']*'|"[^"]*"))?)*\\s*\\/?>`;
  var close_tag = "<\\/[A-Za-z][A-Za-z0-9\\-]*\\s*>";
  new RegExp(`^(?:${open_tag}|${close_tag}|<!---?>|<!--(?:[^-]|-[^-]|--[^>])*-->|<[?][\\s\\S]*?[?]>|<![A-Za-z][^>]*>|<!\\[CDATA\\[[\\s\\S]*?\\]\\]>)`);
  var HTML_OPEN_CLOSE_TAG_RE = new RegExp(`^(?:${open_tag}|${close_tag})`);
  var HTML_SEQUENCES = [
    [
      /^<(script|pre|style|textarea)(?=(\s|>|$))/i,
      /<\/(script|pre|style|textarea)>/i,
      true
    ],
    [
      /^<!--/,
      /-->/,
      true
    ],
    [
      /^<\?/,
      /\?>/,
      true
    ],
    [
      /^<![A-Za-z]/,
      />/,
      true
    ],
    [
      /^<!\[CDATA\[/,
      /\]\]>/,
      true
    ],
    [
      new RegExp(`^</?(${html_blocks_default.join("|")})(?=(\\s|/?>|$))`, "i"),
      /^$/,
      true
    ],
    [
      new RegExp(`${HTML_OPEN_CLOSE_TAG_RE.source}\\s*$`),
      /^$/,
      false
    ]
  ];
  function html_block(state2, startLine, endLine, silent) {
    let pos = state2.bMarks[startLine] + state2.tShift[startLine];
    let max = state2.eMarks[startLine];
    if (state2.sCount[startLine] - state2.blkIndent >= 4) return false;
    if (!state2.md.options.html) return false;
    if (state2.src.charCodeAt(pos) !== 60) return false;
    let lineText = state2.src.slice(pos, max);
    let i = 0;
    for (; i < HTML_SEQUENCES.length; i++) if (HTML_SEQUENCES[i][0].test(lineText)) break;
    if (i === HTML_SEQUENCES.length) return false;
    if (silent) return HTML_SEQUENCES[i][2];
    let nextLine = startLine + 1;
    const endsOnBlankLine = HTML_SEQUENCES[i][1].test("");
    if (!HTML_SEQUENCES[i][1].test(lineText)) for (; nextLine < endLine; nextLine++) {
      if (state2.sCount[nextLine] < state2.blkIndent) {
        if (endsOnBlankLine || !state2.isEmpty(nextLine)) break;
      }
      pos = state2.bMarks[nextLine] + state2.tShift[nextLine];
      max = state2.eMarks[nextLine];
      lineText = state2.src.slice(pos, max);
      if (HTML_SEQUENCES[i][1].test(lineText)) {
        if (lineText.length !== 0) nextLine++;
        break;
      }
    }
    state2.line = nextLine;
    const token = state2.push("html_block", "", 0);
    token.map = [startLine, nextLine];
    token.content = state2.getLines(startLine, nextLine, state2.blkIndent, true);
    return true;
  }
  function heading(state2, startLine, endLine, silent) {
    let pos = state2.bMarks[startLine] + state2.tShift[startLine];
    let max = state2.eMarks[startLine];
    if (state2.sCount[startLine] - state2.blkIndent >= 4) return false;
    let ch = state2.src.charCodeAt(pos);
    if (ch !== 35 || pos >= max) return false;
    let level = 1;
    ch = state2.src.charCodeAt(++pos);
    while (ch === 35 && pos < max && level <= 6) {
      level++;
      ch = state2.src.charCodeAt(++pos);
    }
    if (level > 6 || pos < max && !isSpace(ch)) return false;
    if (silent) return true;
    max = state2.skipSpacesBack(max, pos);
    const tmp = state2.skipCharsBack(max, 35, pos);
    if (tmp > pos && isSpace(state2.src.charCodeAt(tmp - 1))) max = tmp;
    state2.line = startLine + 1;
    const token_o = state2.push("heading_open", `h${level}`, 1);
    token_o.markup = "########".slice(0, level);
    token_o.map = [startLine, state2.line];
    const token_i = state2.push("inline", "", 0);
    token_i.content = asciiTrim(state2.src.slice(pos, max));
    token_i.map = [startLine, state2.line];
    token_i.children = [];
    const token_c = state2.push("heading_close", `h${level}`, -1);
    token_c.markup = "########".slice(0, level);
    return true;
  }
  function lheading(state2, startLine, endLine) {
    const terminatorRules = state2.md.block.ruler.getRules("paragraph");
    if (state2.sCount[startLine] - state2.blkIndent >= 4) return false;
    const oldParentType = state2.parentType;
    state2.parentType = "paragraph";
    let level = 0;
    let marker;
    let nextLine = startLine + 1;
    for (; nextLine < endLine && !state2.isEmpty(nextLine); nextLine++) {
      if (state2.sCount[nextLine] - state2.blkIndent > 3) continue;
      if (state2.sCount[nextLine] >= state2.blkIndent) {
        let pos = state2.bMarks[nextLine] + state2.tShift[nextLine];
        const max = state2.eMarks[nextLine];
        if (pos < max) {
          marker = state2.src.charCodeAt(pos);
          if (marker === 45 || marker === 61) {
            pos = state2.skipChars(pos, marker);
            pos = state2.skipSpaces(pos);
            if (pos >= max) {
              level = marker === 61 ? 1 : 2;
              break;
            }
          }
        }
      }
      if (state2.sCount[nextLine] < 0) continue;
      let terminate = false;
      for (let i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state2, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
      if (terminate) break;
    }
    if (!level) {
      state2.parentType = oldParentType;
      return false;
    }
    const content = asciiTrim(state2.getLines(startLine, nextLine, state2.blkIndent, false));
    state2.line = nextLine + 1;
    const token_o = state2.push("heading_open", `h${level}`, 1);
    token_o.markup = String.fromCharCode(marker);
    token_o.map = [startLine, state2.line];
    const token_i = state2.push("inline", "", 0);
    token_i.content = content;
    token_i.map = [startLine, state2.line - 1];
    token_i.children = [];
    const token_c = state2.push("heading_close", `h${level}`, -1);
    token_c.markup = String.fromCharCode(marker);
    state2.parentType = oldParentType;
    return true;
  }
  function paragraph(state2, startLine, endLine) {
    const terminatorRules = state2.md.block.ruler.getRules("paragraph");
    const oldParentType = state2.parentType;
    let nextLine = startLine + 1;
    state2.parentType = "paragraph";
    for (; nextLine < endLine && !state2.isEmpty(nextLine); nextLine++) {
      if (state2.sCount[nextLine] - state2.blkIndent > 3) continue;
      if (state2.sCount[nextLine] < 0) continue;
      let terminate = false;
      for (let i = 0, l = terminatorRules.length; i < l; i++) if (terminatorRules[i](state2, nextLine, endLine, true)) {
        terminate = true;
        break;
      }
      if (terminate) break;
    }
    const content = asciiTrim(state2.getLines(startLine, nextLine, state2.blkIndent, false));
    state2.line = nextLine;
    const token_o = state2.push("paragraph_open", "p", 1);
    token_o.map = [startLine, state2.line];
    const token_i = state2.push("inline", "", 0);
    token_i.content = content;
    token_i.map = [startLine, state2.line];
    token_i.children = [];
    state2.push("paragraph_close", "p", -1);
    state2.parentType = oldParentType;
    return true;
  }
  var _rules$1 = [
    [
      "table",
      table,
      ["paragraph", "reference"]
    ],
    ["code", code],
    [
      "fence",
      fence,
      [
        "paragraph",
        "reference",
        "blockquote",
        "list"
      ]
    ],
    [
      "blockquote",
      blockquote,
      [
        "paragraph",
        "reference",
        "blockquote",
        "list"
      ]
    ],
    [
      "hr",
      hr,
      [
        "paragraph",
        "reference",
        "blockquote",
        "list"
      ]
    ],
    [
      "list",
      list,
      [
        "paragraph",
        "reference",
        "blockquote"
      ]
    ],
    ["reference", reference],
    [
      "html_block",
      html_block,
      [
        "paragraph",
        "reference",
        "blockquote"
      ]
    ],
    [
      "heading",
      heading,
      [
        "paragraph",
        "reference",
        "blockquote"
      ]
    ],
    ["lheading", lheading],
    ["paragraph", paragraph]
  ];
  var ParserBlock = class {
    constructor() {
      _defineProperty(
        this,
        /**
        * {@link Ruler} instance. Keep configuration of block rules.
        */
        "ruler",
        new Ruler()
      );
      _defineProperty(this, "State", StateBlock);
      for (let i = 0; i < _rules$1.length; i++) this.ruler.push(_rules$1[i][0], _rules$1[i][1], { alt: (_rules$1[i][2] || []).slice() });
    }
    tokenize(state2, startLine, endLine) {
      const rules = this.ruler.getRules("");
      const len = rules.length;
      const maxNesting = state2.md.options.maxNesting;
      let line = startLine;
      let hasEmptyLines = false;
      while (line < endLine) {
        state2.line = line = state2.skipEmptyLines(line);
        if (line >= endLine) break;
        if (state2.sCount[line] < state2.blkIndent) break;
        if (state2.level >= maxNesting) {
          state2.line = endLine;
          break;
        }
        const prevLine = state2.line;
        let ok = false;
        for (let i = 0; i < len; i++) {
          ok = rules[i](state2, line, endLine, false);
          if (ok) {
            if (prevLine >= state2.line) throw new Error("block rule didn't increment state.line");
            break;
          }
        }
        if (!ok) throw new Error("none of the block rules matched");
        state2.tight = !hasEmptyLines;
        if (state2.isEmpty(state2.line - 1)) hasEmptyLines = true;
        line = state2.line;
        if (line < endLine && state2.isEmpty(line)) {
          hasEmptyLines = true;
          line++;
          state2.line = line;
        }
      }
    }
    /**
    * Process input string and push block tokens into `outTokens`
    */
    parse(src, md2, env, outTokens) {
      if (!src) return;
      const state2 = new this.State(src, md2, env, outTokens);
      this.tokenize(state2, state2.line, state2.lineMax);
    }
  };
  var StateInline = class {
    constructor(src, md2, env, outTokens) {
      _defineProperty(this, "pos", 0);
      _defineProperty(this, "level", 0);
      _defineProperty(this, "pending", "");
      _defineProperty(this, "pendingLevel", 0);
      _defineProperty(this, "cache", {});
      _defineProperty(this, "backticks", {});
      _defineProperty(this, "backticksScanned", false);
      _defineProperty(this, "skipHtmlSpecial", false);
      _defineProperty(this, "linkLevel", 0);
      _defineProperty(this, "delimiters", []);
      _defineProperty(this, "_prev_delimiters", []);
      _defineProperty(this, "Token", Token);
      this.src = src;
      this.env = env;
      this.md = md2;
      this.tokens = outTokens;
      this.tokens_meta = Array(outTokens.length);
      this.posMax = this.src.length;
    }
    pushPending() {
      const token = new Token("text", "", 0);
      token.content = this.pending;
      token.level = this.pendingLevel;
      this.tokens.push(token);
      this.pending = "";
      return token;
    }
    push(type, tag, nesting) {
      if (this.pending) this.pushPending();
      const token = new Token(type, tag, nesting);
      let token_meta = void 0;
      if (nesting < 0) {
        this.level--;
        this.delimiters = this._prev_delimiters.pop();
      }
      token.level = this.level;
      if (nesting > 0) {
        this.level++;
        this._prev_delimiters.push(this.delimiters);
        this.delimiters = [];
        token_meta = { delimiters: this.delimiters };
      }
      this.pendingLevel = this.level;
      this.tokens.push(token);
      this.tokens_meta.push(token_meta);
      return token;
    }
    scanDelims(start, canSplitWord) {
      const max = this.posMax;
      const marker = this.src.charCodeAt(start);
      let lastChar;
      if (start === 0) lastChar = 32;
      else if (start === 1) {
        lastChar = this.src.charCodeAt(0);
        if ((lastChar & 63488) === 55296) lastChar = 65533;
      } else {
        lastChar = this.src.charCodeAt(start - 1);
        if ((lastChar & 64512) === 56320) {
          const highSurr = this.src.charCodeAt(start - 2);
          lastChar = (highSurr & 64512) === 55296 ? 65536 + (highSurr - 55296 << 10) + (lastChar - 56320) : 65533;
        } else if ((lastChar & 64512) === 55296) lastChar = 65533;
      }
      let pos = start;
      while (pos < max && this.src.charCodeAt(pos) === marker) pos++;
      const count = pos - start;
      let nextChar = pos < max ? this.src.charCodeAt(pos) : 32;
      if ((nextChar & 64512) === 55296) {
        const lowSurr = this.src.charCodeAt(pos + 1);
        nextChar = (lowSurr & 64512) === 56320 ? 65536 + (nextChar - 55296 << 10) + (lowSurr - 56320) : 65533;
      } else if ((nextChar & 64512) === 56320) nextChar = 65533;
      const isLastPunctChar = isMdAsciiPunct(lastChar) || isPunctCharCode(lastChar);
      const isNextPunctChar = isMdAsciiPunct(nextChar) || isPunctCharCode(nextChar);
      const isLastWhiteSpace = isWhiteSpace(lastChar);
      const isNextWhiteSpace = isWhiteSpace(nextChar);
      const left_flanking = !isNextWhiteSpace && (!isNextPunctChar || isLastWhiteSpace || isLastPunctChar);
      const right_flanking = !isLastWhiteSpace && (!isLastPunctChar || isNextWhiteSpace || isNextPunctChar);
      return {
        can_open: left_flanking && (canSplitWord || !right_flanking || isLastPunctChar),
        can_close: right_flanking && (canSplitWord || !left_flanking || isNextPunctChar),
        length: count
      };
    }
  };
  function isTerminatorChar(ch) {
    switch (ch) {
      case 10:
      case 33:
      case 35:
      case 36:
      case 37:
      case 38:
      case 42:
      case 43:
      case 45:
      case 58:
      case 60:
      case 61:
      case 62:
      case 64:
      case 91:
      case 92:
      case 93:
      case 94:
      case 95:
      case 96:
      case 123:
      case 125:
      case 126:
        return true;
      default:
        return false;
    }
  }
  function text(state2, silent) {
    let pos = state2.pos;
    while (pos < state2.posMax && !isTerminatorChar(state2.src.charCodeAt(pos))) pos++;
    if (pos === state2.pos) return false;
    if (!silent) state2.pending += state2.src.slice(state2.pos, pos);
    state2.pos = pos;
    return true;
  }
  function isAsciiAlpha(code2) {
    return code2 >= 65 && code2 <= 90 || code2 >= 97 && code2 <= 122;
  }
  function isSchemeChar(code2) {
    return code2 >= 65 && code2 <= 90 || code2 >= 97 && code2 <= 122 || code2 >= 48 && code2 <= 57 || code2 === 43 || code2 === 45 || code2 === 46;
  }
  function linkify(state2, silent) {
    if (!state2.md.options.linkify) return false;
    if (state2.linkLevel > 0) return false;
    const pos = state2.pos;
    const max = state2.posMax;
    if (pos + 3 > max) return false;
    if (state2.src.charCodeAt(pos) !== 58) return false;
    if (state2.src.charCodeAt(pos + 1) !== 47) return false;
    if (state2.src.charCodeAt(pos + 2) !== 47) return false;
    const protoMin = pos - Math.min(10, state2.pending.length, pos);
    let protoStart = pos;
    while (protoStart > protoMin && isSchemeChar(state2.src.charCodeAt(protoStart - 1))) protoStart--;
    if (protoStart === pos || !isAsciiAlpha(state2.src.charCodeAt(protoStart))) return false;
    const protoLength = pos - protoStart;
    const link2 = state2.md.linkify.matchAtStart(state2.src.slice(protoStart));
    if (!link2) return false;
    let url = link2.url;
    if (url.length <= protoLength) return false;
    let urlEnd = url.length;
    while (urlEnd > 0 && url.charCodeAt(urlEnd - 1) === 42) urlEnd--;
    if (urlEnd !== url.length) url = url.slice(0, urlEnd);
    const fullUrl = state2.md.normalizeLink(url);
    if (!state2.md.validateLink(fullUrl)) return false;
    if (!silent) {
      state2.pending = state2.pending.slice(0, -protoLength);
      const token_o = state2.push("link_open", "a", 1);
      token_o.attrs = [["href", fullUrl]];
      token_o.markup = "linkify";
      token_o.info = "auto";
      const token_t = state2.push("text", "", 0);
      token_t.content = state2.md.normalizeLinkText(url);
      const token_c = state2.push("link_close", "a", -1);
      token_c.markup = "linkify";
      token_c.info = "auto";
    }
    state2.pos += url.length - protoLength;
    return true;
  }
  function newline(state2, silent) {
    let pos = state2.pos;
    if (state2.src.charCodeAt(pos) !== 10) return false;
    const pmax = state2.pending.length - 1;
    const max = state2.posMax;
    if (!silent) {
      if (pmax >= 0 && state2.pending.charCodeAt(pmax) === 32) {
        if (pmax >= 1 && state2.pending.charCodeAt(pmax - 1) === 32) {
          let ws = pmax - 1;
          while (ws >= 1 && state2.pending.charCodeAt(ws - 1) === 32) ws--;
          state2.pending = state2.pending.slice(0, ws);
          state2.push("hardbreak", "br", 0);
        } else {
          state2.pending = state2.pending.slice(0, -1);
          state2.push("softbreak", "br", 0);
        }
      } else state2.push("softbreak", "br", 0);
    }
    pos++;
    while (pos < max && isSpace(state2.src.charCodeAt(pos))) pos++;
    state2.pos = pos;
    return true;
  }
  var ESCAPED = [];
  for (let i = 0; i < 256; i++) ESCAPED.push(0);
  "\\!\"#$%&'()*+,./:;<=>?@[]^_`{|}~-".split("").forEach(function(ch) {
    ESCAPED[ch.charCodeAt(0)] = 1;
  });
  function escape(state2, silent) {
    let pos = state2.pos;
    const max = state2.posMax;
    if (state2.src.charCodeAt(pos) !== 92) return false;
    pos++;
    if (pos >= max) return false;
    let ch1 = state2.src.charCodeAt(pos);
    if (ch1 === 10) {
      if (!silent) state2.push("hardbreak", "br", 0);
      pos++;
      while (pos < max) {
        ch1 = state2.src.charCodeAt(pos);
        if (!isSpace(ch1)) break;
        pos++;
      }
      state2.pos = pos;
      return true;
    }
    if (ch1 === 32) {
      if (!silent) {
        const token = state2.push("text_special", "", 0);
        token.content = "\\";
        token.markup = "\\";
        token.info = "escape";
      }
      state2.pos = pos;
      return true;
    }
    let escapedStr = state2.src[pos];
    if (ch1 >= 55296 && ch1 <= 56319 && pos + 1 < max) {
      const ch2 = state2.src.charCodeAt(pos + 1);
      if (ch2 >= 56320 && ch2 <= 57343) {
        escapedStr += state2.src[pos + 1];
        pos++;
      }
    }
    const origStr = "\\" + escapedStr;
    if (!silent) {
      const token = state2.push("text_special", "", 0);
      if (ch1 < 256 && ESCAPED[ch1] !== 0) token.content = escapedStr;
      else token.content = origStr;
      token.markup = origStr;
      token.info = "escape";
    }
    state2.pos = pos + 1;
    return true;
  }
  function buildLastRuns(src) {
    const lastRuns = {};
    let pos = 0;
    while ((pos = src.indexOf("`", pos)) !== -1) {
      const start = pos;
      while (src.charCodeAt(++pos) === 96) ;
      lastRuns[pos - start] = start;
    }
    return lastRuns;
  }
  function backtick(state2, silent) {
    var _state$backticks$open;
    const start = state2.pos;
    if (state2.src.charCodeAt(start) !== 96) return false;
    const max = state2.posMax;
    let pos = start + 1;
    while (pos < max && state2.src.charCodeAt(pos) === 96) pos++;
    const marker = state2.src.slice(start, pos);
    const openerLength = marker.length;
    if (!state2.backticksScanned) {
      state2.backticks = buildLastRuns(state2.src);
      state2.backticksScanned = true;
    }
    if (((_state$backticks$open = state2.backticks[openerLength]) !== null && _state$backticks$open !== void 0 ? _state$backticks$open : -1) >= pos) {
      let matchEnd = pos;
      let matchStart;
      while ((matchStart = state2.src.indexOf("`", matchEnd)) !== -1 && matchStart < max) {
        matchEnd = matchStart + 1;
        while (state2.src.charCodeAt(matchEnd) === 96) matchEnd++;
        if (matchEnd > max) break;
        if (matchEnd - matchStart === openerLength) {
          if (!silent) {
            const token = state2.push("code_inline", "code", 0);
            token.markup = marker;
            let content = state2.src.slice(pos, matchStart).replace(/\n/g, " ");
            if (content.startsWith(" ") && content.endsWith(" ") && /[^ ]/.test(content)) content = content.slice(1, -1);
            token.content = content;
          }
          state2.pos = matchEnd;
          return true;
        }
      }
    }
    if (!silent) state2.pending += marker;
    state2.pos = pos;
    return true;
  }
  function strikethrough_tokenize(state2, silent) {
    const start = state2.pos;
    const marker = state2.src.charCodeAt(start);
    if (silent) return false;
    if (marker !== 126) return false;
    const scanned = state2.scanDelims(state2.pos, true);
    let len = scanned.length;
    const ch = String.fromCharCode(marker);
    if (len < 2) return false;
    let token;
    if (len % 2) {
      token = state2.push("text", "", 0);
      token.content = ch;
      len--;
    }
    for (let i = 0; i < len; i += 2) {
      token = state2.push("text", "", 0);
      token.content = ch + ch;
      state2.delimiters.push({
        marker,
        length: 0,
        token: state2.tokens.length - 1,
        end: -1,
        open: scanned.can_open,
        close: scanned.can_close
      });
    }
    state2.pos += scanned.length;
    return true;
  }
  function postProcess$1(state2, delimiters) {
    let token;
    const loneMarkers = [];
    const max = delimiters.length;
    for (let i = 0; i < max; i++) {
      const startDelim = delimiters[i];
      if (startDelim.marker !== 126) continue;
      if (startDelim.end === -1) continue;
      const endDelim = delimiters[startDelim.end];
      token = state2.tokens[startDelim.token];
      token.type = "s_open";
      token.tag = "s";
      token.nesting = 1;
      token.markup = "~~";
      token.content = "";
      token = state2.tokens[endDelim.token];
      token.type = "s_close";
      token.tag = "s";
      token.nesting = -1;
      token.markup = "~~";
      token.content = "";
      if (state2.tokens[endDelim.token - 1].type === "text" && state2.tokens[endDelim.token - 1].content === "~") loneMarkers.push(endDelim.token - 1);
    }
    while (loneMarkers.length) {
      const i = loneMarkers.pop();
      let j = i + 1;
      while (j < state2.tokens.length && state2.tokens[j].type === "s_close") j++;
      j--;
      if (i !== j) {
        token = state2.tokens[j];
        state2.tokens[j] = state2.tokens[i];
        state2.tokens[i] = token;
      }
    }
  }
  function strikethrough_postProcess(state2) {
    const tokens_meta = state2.tokens_meta;
    const max = state2.tokens_meta.length;
    postProcess$1(state2, state2.delimiters);
    for (let curr = 0; curr < max; curr++) {
      var _tokens_meta$curr;
      const delimiters = (_tokens_meta$curr = tokens_meta[curr]) === null || _tokens_meta$curr === void 0 ? void 0 : _tokens_meta$curr.delimiters;
      if (delimiters) postProcess$1(state2, delimiters);
    }
  }
  var strikethrough_default = {
    tokenize: strikethrough_tokenize,
    postProcess: strikethrough_postProcess
  };
  function emphasis_tokenize(state2, silent) {
    const start = state2.pos;
    const marker = state2.src.charCodeAt(start);
    if (silent) return false;
    if (marker !== 95 && marker !== 42) return false;
    const scanned = state2.scanDelims(state2.pos, marker === 42);
    for (let i = 0; i < scanned.length; i++) {
      const token = state2.push("text", "", 0);
      token.content = String.fromCharCode(marker);
      state2.delimiters.push({
        marker,
        length: scanned.length,
        token: state2.tokens.length - 1,
        end: -1,
        open: scanned.can_open,
        close: scanned.can_close
      });
    }
    state2.pos += scanned.length;
    return true;
  }
  function postProcess(state2, delimiters) {
    const max = delimiters.length;
    for (let i = max - 1; i >= 0; i--) {
      const startDelim = delimiters[i];
      if (startDelim.marker !== 95 && startDelim.marker !== 42) continue;
      if (startDelim.end === -1) continue;
      const endDelim = delimiters[startDelim.end];
      const isStrong = i > 0 && delimiters[i - 1].end === startDelim.end + 1 && delimiters[i - 1].marker === startDelim.marker && delimiters[i - 1].token === startDelim.token - 1 && delimiters[startDelim.end + 1].token === endDelim.token + 1;
      const ch = String.fromCharCode(startDelim.marker);
      const token_o = state2.tokens[startDelim.token];
      token_o.type = isStrong ? "strong_open" : "em_open";
      token_o.tag = isStrong ? "strong" : "em";
      token_o.nesting = 1;
      token_o.markup = isStrong ? ch + ch : ch;
      token_o.content = "";
      const token_c = state2.tokens[endDelim.token];
      token_c.type = isStrong ? "strong_close" : "em_close";
      token_c.tag = isStrong ? "strong" : "em";
      token_c.nesting = -1;
      token_c.markup = isStrong ? ch + ch : ch;
      token_c.content = "";
      if (isStrong) {
        state2.tokens[delimiters[i - 1].token].content = "";
        state2.tokens[delimiters[startDelim.end + 1].token].content = "";
        i--;
      }
    }
  }
  function emphasis_post_process(state2) {
    const tokens_meta = state2.tokens_meta;
    const max = state2.tokens_meta.length;
    postProcess(state2, state2.delimiters);
    for (let curr = 0; curr < max; curr++) {
      var _tokens_meta$curr;
      const delimiters = (_tokens_meta$curr = tokens_meta[curr]) === null || _tokens_meta$curr === void 0 ? void 0 : _tokens_meta$curr.delimiters;
      if (delimiters) postProcess(state2, delimiters);
    }
  }
  var emphasis_default = {
    tokenize: emphasis_tokenize,
    postProcess: emphasis_post_process
  };
  function link(state2, silent) {
    let code2, label, res, ref;
    let href = "";
    let title = "";
    let start = state2.pos;
    let parseReference = true;
    if (state2.src.charCodeAt(state2.pos) !== 91) return false;
    const oldPos = state2.pos;
    const max = state2.posMax;
    const labelStart = state2.pos + 1;
    const labelEnd = state2.md.helpers.parseLinkLabel(state2, state2.pos, true);
    if (labelEnd < 0) return false;
    let pos = labelEnd + 1;
    if (pos < max && state2.src.charCodeAt(pos) === 40) {
      parseReference = false;
      pos++;
      for (; pos < max; pos++) {
        code2 = state2.src.charCodeAt(pos);
        if (!isSpace(code2) && code2 !== 10) break;
      }
      if (pos >= max) return false;
      start = pos;
      res = state2.md.helpers.parseLinkDestination(state2.src, pos, state2.posMax);
      if (res.ok) {
        href = state2.md.normalizeLink(res.str);
        if (state2.md.validateLink(href)) pos = res.pos;
        else href = "";
        start = pos;
        for (; pos < max; pos++) {
          code2 = state2.src.charCodeAt(pos);
          if (!isSpace(code2) && code2 !== 10) break;
        }
        res = state2.md.helpers.parseLinkTitle(state2.src, pos, state2.posMax);
        if (pos < max && start !== pos && res.ok) {
          title = res.str;
          pos = res.pos;
          for (; pos < max; pos++) {
            code2 = state2.src.charCodeAt(pos);
            if (!isSpace(code2) && code2 !== 10) break;
          }
        }
      }
      if (pos >= max || state2.src.charCodeAt(pos) !== 41) parseReference = true;
      pos++;
    }
    if (parseReference) {
      if (typeof state2.env.references === "undefined") return false;
      if (pos < max && state2.src.charCodeAt(pos) === 91) {
        start = pos + 1;
        pos = state2.md.helpers.parseLinkLabel(state2, pos);
        if (pos >= 0) label = state2.src.slice(start, pos++);
        else pos = labelEnd + 1;
      } else pos = labelEnd + 1;
      if (!label) label = state2.src.slice(labelStart, labelEnd);
      label = normalizeReference(label);
      ref = state2.env.references[label];
      if (!ref) {
        state2.pos = oldPos;
        return false;
      }
      href = ref.href;
      title = ref.title;
    }
    if (!silent) {
      state2.pos = labelStart;
      state2.posMax = labelEnd;
      const token_o = state2.push("link_open", "a", 1);
      const attrs = [["href", href]];
      token_o.attrs = attrs;
      if (title) attrs.push(["title", title]);
      if (label) {
        const meta = /* @__PURE__ */ Object.create(null);
        meta.label = label;
        token_o.meta = meta;
      }
      state2.linkLevel++;
      state2.md.inline.tokenize(state2);
      state2.linkLevel--;
      state2.push("link_close", "a", -1);
    }
    state2.pos = pos;
    state2.posMax = max;
    return true;
  }
  function image(state2, silent) {
    let code2, content, label, pos, ref, res, title, start;
    let href = "";
    const oldPos = state2.pos;
    const max = state2.posMax;
    if (state2.src.charCodeAt(state2.pos) !== 33) return false;
    if (state2.src.charCodeAt(state2.pos + 1) !== 91) return false;
    const labelStart = state2.pos + 2;
    const labelEnd = state2.md.helpers.parseLinkLabel(state2, state2.pos + 1, false);
    if (labelEnd < 0) return false;
    pos = labelEnd + 1;
    if (pos < max && state2.src.charCodeAt(pos) === 40) {
      pos++;
      for (; pos < max; pos++) {
        code2 = state2.src.charCodeAt(pos);
        if (!isSpace(code2) && code2 !== 10) break;
      }
      if (pos >= max) return false;
      start = pos;
      res = state2.md.helpers.parseLinkDestination(state2.src, pos, state2.posMax);
      if (res.ok) {
        href = state2.md.normalizeLink(res.str);
        if (state2.md.validateLink(href)) pos = res.pos;
        else href = "";
      }
      start = pos;
      for (; pos < max; pos++) {
        code2 = state2.src.charCodeAt(pos);
        if (!isSpace(code2) && code2 !== 10) break;
      }
      res = state2.md.helpers.parseLinkTitle(state2.src, pos, state2.posMax);
      if (pos < max && start !== pos && res.ok) {
        title = res.str;
        pos = res.pos;
        for (; pos < max; pos++) {
          code2 = state2.src.charCodeAt(pos);
          if (!isSpace(code2) && code2 !== 10) break;
        }
      } else title = "";
      if (pos >= max || state2.src.charCodeAt(pos) !== 41) {
        state2.pos = oldPos;
        return false;
      }
      pos++;
    } else {
      if (typeof state2.env.references === "undefined") return false;
      if (pos < max && state2.src.charCodeAt(pos) === 91) {
        start = pos + 1;
        pos = state2.md.helpers.parseLinkLabel(state2, pos);
        if (pos >= 0) label = state2.src.slice(start, pos++);
        else pos = labelEnd + 1;
      } else pos = labelEnd + 1;
      if (!label) label = state2.src.slice(labelStart, labelEnd);
      label = normalizeReference(label);
      ref = state2.env.references[label];
      if (!ref) {
        state2.pos = oldPos;
        return false;
      }
      href = ref.href;
      title = ref.title;
    }
    if (!silent) {
      content = state2.src.slice(labelStart, labelEnd);
      const tokens = [];
      state2.md.inline.parse(content, state2.md, state2.env, tokens);
      const token = state2.push("image", "img", 0);
      const attrs = [["src", href], ["alt", ""]];
      token.attrs = attrs;
      token.children = tokens;
      token.content = content;
      if (title) attrs.push(["title", title]);
      if (label) {
        const meta = /* @__PURE__ */ Object.create(null);
        meta.label = label;
        token.meta = meta;
      }
    }
    state2.pos = pos;
    state2.posMax = max;
    return true;
  }
  var EMAIL_RE = /^([a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)$/;
  var AUTOLINK_RE = /^([a-zA-Z][a-zA-Z0-9+.-]{1,31}):([^<>\x00-\x20]*)$/;
  function autolink(state2, silent) {
    let pos = state2.pos;
    if (state2.src.charCodeAt(pos) !== 60) return false;
    const start = state2.pos;
    const max = state2.posMax;
    for (; ; ) {
      if (++pos >= max) return false;
      const ch = state2.src.charCodeAt(pos);
      if (ch === 60) return false;
      if (ch === 62) break;
    }
    const url = state2.src.slice(start + 1, pos);
    if (AUTOLINK_RE.test(url)) {
      const fullUrl = state2.md.normalizeLink(url);
      if (!state2.md.validateLink(fullUrl)) return false;
      if (!silent) {
        const token_o = state2.push("link_open", "a", 1);
        token_o.attrs = [["href", fullUrl]];
        token_o.markup = "autolink";
        token_o.info = "auto";
        const token_t = state2.push("text", "", 0);
        token_t.content = state2.md.normalizeLinkText(url);
        const token_c = state2.push("link_close", "a", -1);
        token_c.markup = "autolink";
        token_c.info = "auto";
      }
      state2.pos += url.length + 2;
      return true;
    }
    if (EMAIL_RE.test(url)) {
      const fullUrl = state2.md.normalizeLink(`mailto:${url}`);
      if (!state2.md.validateLink(fullUrl)) return false;
      if (!silent) {
        const token_o = state2.push("link_open", "a", 1);
        token_o.attrs = [["href", fullUrl]];
        token_o.markup = "autolink";
        token_o.info = "auto";
        const token_t = state2.push("text", "", 0);
        token_t.content = state2.md.normalizeLinkText(url);
        const token_c = state2.push("link_close", "a", -1);
        token_c.markup = "autolink";
        token_c.info = "auto";
      }
      state2.pos += url.length + 2;
      return true;
    }
    return false;
  }
  function isLinkOpen(str) {
    return /^<a[>\s]/i.test(str);
  }
  function isLinkClose(str) {
    return /^<\/a\s*>/i.test(str);
  }
  function isLetter(ch) {
    const lc = ch | 32;
    return lc >= 97 && lc <= 122;
  }
  function scanSpecial(state2, pos) {
    const src = state2.src;
    let start;
    let terminator;
    if (src.startsWith("<!--", pos)) {
      if (src.startsWith(">", pos + 4)) return pos + 5;
      if (src.startsWith("->", pos + 4)) return pos + 6;
      start = pos + 4;
      terminator = "-->";
    } else if (src.startsWith("<![CDATA[", pos)) {
      start = pos + 9;
      terminator = "]]>";
    } else if (src.charCodeAt(pos + 1) === 63) {
      start = pos + 2;
      terminator = "?>";
    } else if (isLetter(src.charCodeAt(pos + 2))) {
      start = pos + 3;
      terminator = ">";
    } else return -1;
    if (state2.skipHtmlSpecial) return -1;
    const end = src.indexOf(terminator, start);
    if (end < 0) {
      state2.skipHtmlSpecial = true;
      return -1;
    }
    return end + terminator.length;
  }
  function html_inline(state2, silent) {
    if (!state2.md.options.html) return false;
    const max = state2.posMax;
    const pos = state2.pos;
    if (state2.src.charCodeAt(pos) !== 60 || pos + 2 >= max) return false;
    let end;
    const ch = state2.src.charCodeAt(pos + 1);
    if (ch === 33 || ch === 63) end = scanSpecial(state2, pos);
    else if (ch === 47 || isLetter(ch)) {
      const match = state2.src.slice(pos).match(HTML_OPEN_CLOSE_TAG_RE);
      end = match ? pos + match[0].length : -1;
    } else return false;
    if (end < 0) return false;
    if (!silent) {
      const token = state2.push("html_inline", "", 0);
      token.content = state2.src.slice(pos, end);
      if (isLinkOpen(token.content)) state2.linkLevel++;
      if (isLinkClose(token.content)) state2.linkLevel--;
    }
    state2.pos = end;
    return true;
  }
  var DIGITAL_RE = /^&#((?:x[a-f0-9]{1,6}|[0-9]{1,7}));/i;
  var NAMED_RE = /^&([a-z][a-z0-9]{1,31});/i;
  function entity(state2, silent) {
    const pos = state2.pos;
    const max = state2.posMax;
    if (state2.src.charCodeAt(pos) !== 38) return false;
    if (pos + 1 >= max) return false;
    if (state2.src.charCodeAt(pos + 1) === 35) {
      const match = state2.src.slice(pos).match(DIGITAL_RE);
      if (match) {
        if (!silent) {
          const code2 = match[1][0].toLowerCase() === "x" ? parseInt(match[1].slice(1), 16) : parseInt(match[1], 10);
          const token = state2.push("text_special", "", 0);
          token.content = isValidEntityCode(code2) ? fromCodePoint(code2) : fromCodePoint(65533);
          token.markup = match[0];
          token.info = "entity";
        }
        state2.pos += match[0].length;
        return true;
      }
    } else {
      const match = state2.src.slice(pos).match(NAMED_RE);
      if (match) {
        const decoded = decodeHTMLStrict(match[0]);
        if (decoded !== match[0]) {
          if (!silent) {
            const token = state2.push("text_special", "", 0);
            token.content = decoded;
            token.markup = match[0];
            token.info = "entity";
          }
          state2.pos += match[0].length;
          return true;
        }
      }
    }
    return false;
  }
  function processDelimiters(delimiters) {
    const openersBottom = {};
    const max = delimiters.length;
    if (!max) return;
    let headerIdx = 0;
    let lastTokenIdx = -2;
    const jumps = [];
    for (let closerIdx = 0; closerIdx < max; closerIdx++) {
      const closer = delimiters[closerIdx];
      jumps.push(0);
      if (delimiters[headerIdx].marker !== closer.marker || lastTokenIdx !== closer.token - 1) headerIdx = closerIdx;
      lastTokenIdx = closer.token;
      closer.length = closer.length || 0;
      if (!closer.close) continue;
      if (!openersBottom.hasOwnProperty(closer.marker)) openersBottom[closer.marker] = [
        -1,
        -1,
        -1,
        -1,
        -1,
        -1
      ];
      const minOpenerIdx = openersBottom[closer.marker][(closer.open ? 3 : 0) + closer.length % 3];
      let openerIdx = headerIdx - jumps[headerIdx] - 1;
      let newMinOpenerIdx = openerIdx;
      for (; openerIdx > minOpenerIdx; openerIdx -= jumps[openerIdx] + 1) {
        const opener = delimiters[openerIdx];
        if (opener.marker !== closer.marker) continue;
        if (opener.open && opener.end < 0) {
          let isOddMatch = false;
          if (opener.close || closer.open) {
            if ((opener.length + closer.length) % 3 === 0) {
              if (opener.length % 3 !== 0 || closer.length % 3 !== 0) isOddMatch = true;
            }
          }
          if (!isOddMatch) {
            const lastJump = openerIdx > 0 && !delimiters[openerIdx - 1].open ? jumps[openerIdx - 1] + 1 : 0;
            jumps[closerIdx] = closerIdx - openerIdx + lastJump;
            jumps[openerIdx] = lastJump;
            closer.open = false;
            opener.end = closerIdx;
            opener.close = false;
            newMinOpenerIdx = -1;
            lastTokenIdx = -2;
            break;
          }
        }
      }
      if (newMinOpenerIdx !== -1) openersBottom[closer.marker][(closer.open ? 3 : 0) + (closer.length || 0) % 3] = newMinOpenerIdx;
    }
  }
  function link_pairs(state2) {
    const tokens_meta = state2.tokens_meta;
    const max = state2.tokens_meta.length;
    processDelimiters(state2.delimiters);
    for (let curr = 0; curr < max; curr++) {
      var _tokens_meta$curr;
      const delimiters = (_tokens_meta$curr = tokens_meta[curr]) === null || _tokens_meta$curr === void 0 ? void 0 : _tokens_meta$curr.delimiters;
      if (delimiters) processDelimiters(delimiters);
    }
  }
  function fragments_join(state2) {
    let curr, last;
    let level = 0;
    const tokens = state2.tokens;
    const max = state2.tokens.length;
    for (curr = last = 0; curr < max; curr++) {
      if (tokens[curr].nesting < 0) level--;
      tokens[curr].level = level;
      if (tokens[curr].nesting > 0) level++;
      if (tokens[curr].type === "text" && curr + 1 < max && tokens[curr + 1].type === "text") tokens[curr + 1].content = tokens[curr].content + tokens[curr + 1].content;
      else {
        if (curr !== last) tokens[last] = tokens[curr];
        last++;
      }
    }
    if (curr !== last) tokens.length = last;
  }
  var _rules = [
    ["text", text],
    ["linkify", linkify],
    ["newline", newline],
    ["escape", escape],
    ["backticks", backtick],
    ["strikethrough", strikethrough_default.tokenize],
    ["emphasis", emphasis_default.tokenize],
    ["link", link],
    ["image", image],
    ["autolink", autolink],
    ["html_inline", html_inline],
    ["entity", entity]
  ];
  var _rules2 = [
    ["balance_pairs", link_pairs],
    ["strikethrough", strikethrough_default.postProcess],
    ["emphasis", emphasis_default.postProcess],
    ["fragments_join", fragments_join]
  ];
  var ParserInline = class {
    constructor() {
      _defineProperty(
        this,
        /**
        * {@link Ruler} instance. Keep configuration of inline rules.
        */
        "ruler",
        new Ruler()
      );
      _defineProperty(
        this,
        /**
        * {@link Ruler} instance. Second ruler used for post-processing
        * (e.g. in emphasis-like rules).
        */
        "ruler2",
        new Ruler()
      );
      _defineProperty(this, "State", StateInline);
      for (let i = 0; i < _rules.length; i++) this.ruler.push(_rules[i][0], _rules[i][1]);
      for (let i = 0; i < _rules2.length; i++) this.ruler2.push(_rules2[i][0], _rules2[i][1]);
    }
    skipToken(state2) {
      const pos = state2.pos;
      const rules = this.ruler.getRules("");
      const len = rules.length;
      const maxNesting = state2.md.options.maxNesting;
      const cache = state2.cache;
      if (typeof cache[pos] !== "undefined") {
        state2.pos = cache[pos];
        return;
      }
      let ok = false;
      if (state2.level < maxNesting) for (let i = 0; i < len; i++) {
        state2.level++;
        ok = rules[i](state2, true);
        state2.level--;
        if (ok) {
          if (pos >= state2.pos) throw new Error("inline rule didn't increment state.pos");
          break;
        }
      }
      else state2.pos = state2.posMax;
      if (!ok) state2.pos++;
      cache[pos] = state2.pos;
    }
    tokenize(state2) {
      const rules = this.ruler.getRules("");
      const len = rules.length;
      const end = state2.posMax;
      const maxNesting = state2.md.options.maxNesting;
      while (state2.pos < end) {
        const prevPos = state2.pos;
        let ok = false;
        if (state2.level < maxNesting) for (let i = 0; i < len; i++) {
          ok = rules[i](state2, false);
          if (ok) {
            if (prevPos >= state2.pos) throw new Error("inline rule didn't increment state.pos");
            break;
          }
        }
        if (ok) {
          if (state2.pos >= end) break;
          continue;
        }
        state2.pending += state2.src[state2.pos++];
      }
      if (state2.pending) state2.pushPending();
    }
    /**
    * Process input string and push inline tokens into `outTokens`
    */
    parse(str, md2, env, outTokens) {
      const state2 = new this.State(str, md2, env, outTokens);
      this.tokenize(state2);
      const rules = this.ruler2.getRules("");
      const len = rules.length;
      for (let i = 0; i < len; i++) rules[i](state2);
    }
  };
  var config = {
    default: {
      options: {
        html: false,
        xhtmlOut: false,
        breaks: false,
        langPrefix: "language-",
        linkify: false,
        typographer: false,
        quotes: "\u201C\u201D\u2018\u2019",
        highlight: null,
        maxNesting: 100
      },
      components: {
        core: {},
        block: {},
        inline: {}
      }
    },
    zero: {
      options: {
        html: false,
        xhtmlOut: false,
        breaks: false,
        langPrefix: "language-",
        linkify: false,
        typographer: false,
        quotes: "\u201C\u201D\u2018\u2019",
        highlight: null,
        maxNesting: 20
      },
      components: {
        core: { rules: [
          "normalize",
          "block",
          "strip_references",
          "inline",
          "text_join"
        ] },
        block: { rules: ["paragraph"] },
        inline: {
          rules: ["text"],
          rules2: ["balance_pairs", "fragments_join"]
        }
      }
    },
    commonmark: {
      options: {
        html: true,
        xhtmlOut: true,
        breaks: false,
        langPrefix: "language-",
        linkify: false,
        typographer: false,
        quotes: "\u201C\u201D\u2018\u2019",
        highlight: null,
        maxNesting: 20
      },
      components: {
        core: { rules: [
          "normalize",
          "block",
          "strip_references",
          "inline",
          "text_join"
        ] },
        block: { rules: [
          "blockquote",
          "code",
          "fence",
          "heading",
          "hr",
          "html_block",
          "lheading",
          "list",
          "reference",
          "paragraph"
        ] },
        inline: {
          rules: [
            "autolink",
            "backticks",
            "emphasis",
            "entity",
            "escape",
            "html_inline",
            "image",
            "link",
            "newline",
            "text"
          ],
          rules2: [
            "balance_pairs",
            "emphasis",
            "fragments_join"
          ]
        }
      }
    }
  };
  var BAD_PROTO_RE = /^(vbscript|javascript|file|data):/;
  var GOOD_DATA_RE = /^data:image\/(gif|png|jpeg|webp);/;
  var RECODE_HOSTNAME_FOR = [
    "http:",
    "https:",
    "mailto:"
  ];
  var MarkdownIt = class {
    /**
    * Link validation function. CommonMark allows too much in links. By default
    * we disable `javascript:`, `vbscript:`, `file:` schemas, and almost all `data:...` schemas
    * except some embedded image types.
    *
    * You can change this behaviour:
    *
    * @example
    * ```javascript
    * import MarkdownIt from 'markdown-it'
    * const md = new MarkdownIt()
    *
    * // enable everything
    * md.validateLink = function () { return true; }
    * ```
    */
    validateLink(url) {
      const str = url.trim().toLowerCase();
      return BAD_PROTO_RE.test(str) ? GOOD_DATA_RE.test(str) : true;
    }
    /**
    * Function used to encode link url to a machine-readable format,
    * which includes url-encoding, punycode, etc.
    */
    normalizeLink(url) {
      const parsed = parse_default(url, true);
      if (parsed.hostname) {
        if (!parsed.protocol || RECODE_HOSTNAME_FOR.indexOf(parsed.protocol) >= 0) try {
          parsed.hostname = punycode_es6_default.toASCII(parsed.hostname);
        } catch (er) {
        }
      }
      if (parsed.auth) parsed.auth = encode_default(parsed.auth);
      if (parsed.hostname) parsed.hostname = encode_default(parsed.hostname);
      if (parsed.pathname) parsed.pathname = encode_default(parsed.pathname);
      if (parsed.search) parsed.search = encode_default(parsed.search);
      if (parsed.hash) parsed.hash = encode_default(parsed.hash);
      return format(parsed);
    }
    /**
    * Function used to decode link url to a human-readable format`
    */
    normalizeLinkText(url) {
      const parsed = parse_default(url, true);
      if (parsed.hostname) {
        if (!parsed.protocol || RECODE_HOSTNAME_FOR.indexOf(parsed.protocol) >= 0) try {
          parsed.hostname = punycode_es6_default.toUnicode(parsed.hostname);
        } catch (er) {
        }
      }
      return decode_default(format(parsed), decode_default.defaultChars + "%");
    }
    constructor(...args) {
      _defineProperty(
        this,
        /**
        * Instance of {@link ParserInline}. You may need it to add new rules when
        * writing plugins. For simple rules control use {@link MarkdownIt.disable}
        * and {@link MarkdownIt.enable}.
        */
        "inline",
        new ParserInline()
      );
      _defineProperty(
        this,
        /**
        * Instance of {@link ParserBlock}. You may need it to add new rules when
        * writing plugins. For simple rules control use {@link MarkdownIt.disable}
        * and {@link MarkdownIt.enable}.
        */
        "block",
        new ParserBlock()
      );
      _defineProperty(
        this,
        /**
        * Instance of {@link ParserCore} chain executor. You may need it to add new
        * rules when writing plugins. For simple rules control use
        * {@link MarkdownIt.disable} and {@link MarkdownIt.enable}.
        */
        "core",
        new ParserCore()
      );
      _defineProperty(
        this,
        /**
        * Instance of {@link Renderer}. Use it to modify output look. Or to add rendering
        * rules for new token types, generated by plugins.
        *
        * See {@link Renderer} docs and
        * [source code](https://github.com/markdown-it/markdown-it/blob/master/src/renderer.ts).
        *
        * @example
        * ```javascript
        * import MarkdownIt from 'markdown-it'
        * const md = new MarkdownIt()
        *
        * function myToken(tokens, idx, options, env, self) {
        *   //...
        *   return result;
        * };
        *
        * md.renderer.rules['my_token'] = myToken
        * ```
        */
        "renderer",
        new Renderer()
      );
      _defineProperty(
        this,
        /**
        * [linkify-it](https://github.com/markdown-it/linkify-it) instance.
        * Used by [linkify](https://github.com/markdown-it/markdown-it/blob/master/src/rules_core/linkify.ts)
        * rule.
        */
        "linkify",
        new LinkifyIt()
      );
      _defineProperty(
        this,
        /**
        * Assorted utility functions, useful to write plugins. See details
        * [here](https://github.com/markdown-it/markdown-it/blob/master/src/common/utils.ts).
        */
        "utils",
        utils_exports
      );
      _defineProperty(
        this,
        /**
        * Link components parser functions, useful to write plugins. See details
        * [here](https://github.com/markdown-it/markdown-it/blob/master/src/helpers).
        */
        "helpers",
        Object.assign({}, helpers_exports)
      );
      const [presetNameOrOptions, options] = args;
      if (typeof presetNameOrOptions === "string") {
        this.configure(presetNameOrOptions);
        if (options) this.set(options);
      } else {
        this.configure("default");
        this.set(presetNameOrOptions || {});
      }
    }
    /**
    * Set parser options (in the same format as in constructor). Probably, you
    * will never need it, but you can change options after constructor call.
    *
    * __Note:__ To achieve the best possible performance, don't modify a
    * `markdown-it` instance options on the fly. If you need multiple configurations
    * it's best to create multiple instances and initialize each with separate
    * config.
    *
    * @example
    * ```javascript
    * import MarkdownIt from 'markdown-it'
    *
    * const md = new MarkdownIt()
    *   .set({ html: true, breaks: true })
    *   .set({ typographer: true })
    * ```
    */
    set(options) {
      Object.assign(this.options, options);
      return this;
    }
    /**
    * Batch load of all options and compenent settings. This is internal method,
    * and you probably will not need it. But if you will - see available presets
    * and data structure [here](https://github.com/markdown-it/markdown-it/tree/master/src/presets)
    *
    * We strongly recommend to use presets instead of direct config loads. That
    * will give better compatibility with next versions.
    */
    configure(presets) {
      let p;
      if (typeof presets === "string") {
        const presetName = presets;
        p = config[presetName];
        if (!p) throw new Error(`Wrong 'markdown-it' preset "${presetName}", check name`);
      } else p = presets;
      if (!p) throw new Error("Wrong `markdown-it` preset, can't be empty");
      if (p.options) this.options = { ...p.options };
      const components = p.components;
      if (components) {
        var _components$inline;
        [
          "core",
          "block",
          "inline"
        ].forEach((name) => {
          var _components$name;
          const rules = (_components$name = components[name]) === null || _components$name === void 0 ? void 0 : _components$name.rules;
          if (rules) this[name].ruler.enableOnly(rules);
        });
        const rules2 = (_components$inline = components.inline) === null || _components$inline === void 0 ? void 0 : _components$inline.rules2;
        if (rules2) this.inline.ruler2.enableOnly(rules2);
      }
      return this;
    }
    /**
    * Enable list or rules. It will automatically find appropriate components,
    * containing rules with given names. If rule not found, and `ignoreInvalid`
    * not set - throws exception.
    *
    * @example
    * ```javascript
    * import MarkdownIt from 'markdown-it'
    *
    * const md = new MarkdownIt()
    *   .enable(['sub', 'sup'])
    *   .disable('smartquotes')
    * ```
    */
    enable(list2, ignoreInvalid = false) {
      let result = [];
      if (!Array.isArray(list2)) list2 = [list2];
      [
        "core",
        "block",
        "inline"
      ].forEach((chain) => {
        result = result.concat(this[chain].ruler.enable(list2, true));
      });
      result = result.concat(this.inline.ruler2.enable(list2, true));
      const missed = list2.filter((name) => result.indexOf(name) < 0);
      if (missed.length && !ignoreInvalid) throw new Error(`MarkdownIt. Failed to enable unknown rule(s): ${missed}`);
      return this;
    }
    /**
    * The same as {@link MarkdownIt.enable}, but turn specified rules off.
    */
    disable(list2, ignoreInvalid = false) {
      let result = [];
      if (!Array.isArray(list2)) list2 = [list2];
      [
        "core",
        "block",
        "inline"
      ].forEach((chain) => {
        result = result.concat(this[chain].ruler.disable(list2, true));
      });
      result = result.concat(this.inline.ruler2.disable(list2, true));
      const missed = list2.filter((name) => result.indexOf(name) < 0);
      if (missed.length && !ignoreInvalid) throw new Error(`MarkdownIt. Failed to disable unknown rule(s): ${missed}`);
      return this;
    }
    /**
    * Load specified plugin with given params into current parser instance.
    * It's just a sugar to call `plugin(md, params)` with curring.
    *
    * @example
    * ```javascript
    * import MarkdownIt from 'markdown-it'
    * import iterator from 'markdown-it-for-inline'
    *
    * const md = new MarkdownIt()
    *   .use(iterator, 'foo_replace', 'text', function (tokens, idx) {
    *     tokens[idx].content = tokens[idx].content.replace(/foo/g, 'bar')
    *   })
    * ```
    */
    use(plugin, ...params) {
      plugin.apply(plugin, [this, ...params]);
      return this;
    }
    /**
    * Parse input string and return list of block tokens (special token type
    * "inline" will contain list of inline tokens). You should not call this
    * method directly, until you write custom renderer (for example, to produce
    * AST).
    *
    * `env` is used to pass data between "distributed" rules and return additional
    * metadata like reference info, needed for the renderer. It also can be used to
    * inject data in specific cases. Usually, you will be ok to pass `{}`,
    * and then pass updated object to renderer.
    */
    parse(src, env) {
      if (typeof src !== "string") throw new Error("Input data should be a String");
      const state2 = new this.core.State(src, this, env);
      this.core.process(state2);
      return state2.tokens;
    }
    /**
    * Render markdown string into html. It does all magic for you :).
    *
    * `env` can be used to inject additional metadata (`{}` by default).
    * But you will not need it with high probability. See also comment
    * in {@link MarkdownIt.parse}.
    */
    render(src, env = {}) {
      return this.renderer.render(this.parse(src, env), this.options, env);
    }
    /**
    * The same as {@link MarkdownIt.parse} but skip all block rules. It returns
    * the block tokens list with the single `inline` element, containing parsed
    * inline tokens in `children` property. Also updates `env` object.
    */
    parseInline(src, env) {
      const state2 = new this.core.State(src, this, env);
      state2.inlineMode = true;
      this.core.process(state2);
      return state2.tokens;
    }
    /**
    * Similar to {@link MarkdownIt.render} but for single paragraph content.
    * Result will NOT be wrapped into `<p>` tags.
    */
    renderInline(src, env = {}) {
      return this.renderer.render(this.parseInline(src, env), this.options, env);
    }
  };
  _defineProperty(MarkdownIt, "Token", Token);
  _defineProperty(MarkdownIt, "Ruler", Ruler);
  _defineProperty(MarkdownIt, "Renderer", Renderer);
  _defineProperty(MarkdownIt, "ParserCore", ParserCore);
  _defineProperty(MarkdownIt, "StateCore", StateCore);
  _defineProperty(MarkdownIt, "ParserBlock", ParserBlock);
  _defineProperty(MarkdownIt, "StateBlock", StateBlock);
  _defineProperty(MarkdownIt, "ParserInline", ParserInline);
  _defineProperty(MarkdownIt, "StateInline", StateInline);
  var MarkdownItCallable = callable(MarkdownIt);

  // src/panel/qualification-map.js
  var LINES = [
    { title: "\u4F18\u8D28\u4E2D\u5C0F\u4F01\u4E1A\u7EBF", ids: ["Q-CXX", "Q-KJXZ", "Q-ZJTX", "Q-LITTLE"] },
    { title: "\u9AD8\u4F01\u7EBF", ids: ["Q-HITECH"] },
    { title: "\u79D1\u6280\u5C0F\u5DE8\u4EBA\u7EBF", ids: ["Q-GAZELLE-P", "Q-GAZELLE"] },
    { title: "\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7EBF", ids: ["Q-XH-TC", "Q-SH-TC", "Q-NAT-TC"] },
    { title: "\u77E5\u8BC6\u4EA7\u6743\u7EBF", ids: ["Q-IP-PILOT", "Q-IP-DEMO"] },
    { title: "\u5F85\u6838\u5B9E\u4E0E\u4E13\u9879", ids: ["Q-XH-DUAL", "Q-CHAMPION", "Q-HQ", "Q-FIRST", "Q-STANDARD"] }
  ];
  function h(tag, cls, text2) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text2 != null) node.textContent = text2;
    return node;
  }
  function statusTone(status) {
    if (status === "\u5DF2\u5B8C\u6210") return "ok";
    if (status === "\u590D\u6838\u4E2D" || status === "\u7533\u62A5\u4E2D") return "info";
    if (status === "\u7B79\u5907" || status === "\u5F85\u6838\u5B9E") return "warn";
    return "muted";
  }
  function statusBadge(status) {
    return h("span", `badge badge-${statusTone(status)}`, status);
  }
  function emphasize(text2) {
    const frag = document.createDocumentFragment();
    const re = /(\d+(?:\.\d+)?(?:\s*[%万亿项人件分年月日])?)/g;
    let last = 0;
    let match;
    while (match = re.exec(text2)) {
      if (match.index > last) frag.append(text2.slice(last, match.index));
      frag.append(h("b", "qmap-num", match[1]));
      last = re.lastIndex;
    }
    if (last < text2.length) frag.append(text2.slice(last));
    return frag;
  }
  function whenOf(q) {
    if (q.bucket === "held") return q.validity?.text || "\u2014";
    return q.earliest?.text || "\u2014";
  }
  function itemMeta(q) {
    return [q.level, whenOf(q)].filter(Boolean).join(" \xB7 ");
  }
  function condNode(condition, big = false) {
    const li = h("li", big ? "qmap-cond qmap-cond-lg" : "qmap-cond");
    const text2 = h("span", "qmap-cond-text");
    text2.append(emphasize(condition.text));
    li.append(text2);
    if (condition.tag) li.append(h("span", "qmap-tag", condition.tag));
    return li;
  }
  function toolbar(focused) {
    const bar = h("div", "qmap-toolbar");
    if (!focused) {
      const xmind = h("button", "btn small", "\u6253\u5F00 Xmind");
      xmind.type = "button";
      xmind.dataset.openXmind = "";
      const copy = h("button", "btn small ghost", "\u590D\u5236 Xmind \u8DEF\u5F84");
      copy.type = "button";
      copy.dataset.copyXmind = "";
      bar.append(xmind, copy);
    }
    const html = h("button", focused ? "btn small" : "btn small ghost", "\u5728\u6D4F\u89C8\u5668\u6253\u5F00 HTML");
    html.type = "button";
    html.dataset.openHtml = "";
    bar.append(html);
    if (focused) {
      const total = h("button", "btn small ghost", "\u67E5\u770B\u603B\u56FE");
      total.type = "button";
      total.dataset.openTotal = "";
      bar.append(total);
    }
    return bar;
  }
  function singleView(item) {
    const wrap = h("div", "qmap qmap-single");
    const root2 = h("div", "qmap-root");
    root2.append(h("div", "qmap-root-name", item.name));
    const meta = h("div", "qmap-root-meta");
    meta.append(statusBadge(item.status));
    meta.append(h("span", "qmap-root-sub", [item.level, item.kind, whenOf(item)].filter(Boolean).join(" \xB7 ")));
    root2.append(meta);
    wrap.append(root2);
    const conditions = item.conditions || [];
    if (!conditions.length) {
      wrap.append(h("div", "qmap-empty", "\u6761\u4EF6\u672A\u53D6\u5230\u539F\u6587\u3002"));
      return wrap;
    }
    const list2 = h("ul", "qmap-conds qmap-conds-lg");
    for (const condition of conditions) list2.append(condNode(condition, true));
    wrap.append(list2);
    if ((item.sources || []).length) {
      const note = h("div", "qmap-source");
      note.append(h("span", "qmap-source-label", "\u4F9D\u636E"));
      note.append(h("span", "", item.sources.map((s) => s.doc_number || s.label).join(" \xB7 ")));
      wrap.append(note);
    }
    return wrap;
  }
  function branchView(title, items) {
    const branch = h("section", "qmap-branch");
    const head = h("div", "qmap-branch-head");
    head.append(h("h2", "qmap-branch-title", title));
    head.append(h("span", "qmap-branch-count", `${items.length} \u9879`));
    branch.append(head);
    const list2 = h("ul", "qmap-items");
    for (const item of items) {
      const li = h("li", "qmap-item");
      const head2 = h("div", "qmap-item-head");
      const name = h("button", "qmap-name", item.name);
      name.type = "button";
      name.dataset.openItem = item.id;
      head2.append(name);
      head2.append(statusBadge(item.status));
      li.append(head2);
      li.append(h("div", "qmap-item-meta", itemMeta(item)));
      const conditions = item.conditions || [];
      if (conditions.length) {
        const ul = h("ul", "qmap-conds");
        for (const condition of conditions) ul.append(condNode(condition));
        li.append(ul);
      }
      list2.append(li);
    }
    branch.append(list2);
    return branch;
  }
  function renderQualificationMap(items, focusId, revision) {
    const page = h("div", "page qmap-page");
    const back = h("button", "back-link", "\u2190 \u8FD4\u56DE");
    back.type = "button";
    back.dataset.back = focusId ? "detail" : "list";
    page.append(back);
    const focus = focusId ? items.find((q) => q.id === focusId) : null;
    const head = h("div", "page-head");
    head.append(h("h1", "page-title", focus ? focus.name : "\u8D44\u8D28\u8DEF\u7EBF\u56FE"));
    head.append(h("span", "page-note", focus ? `\u6761\u4EF6\u56FE \xB7 ${(focus.conditions || []).length} \u6761\u6761\u4EF6` : `6 \u6761\u7EBF \xB7 ${items.length} \u9879 \xB7 r${revision || "\u2014"}`));
    page.append(head, toolbar(!!focus));
    if (focus) {
      page.append(singleView(focus));
      return page;
    }
    const map2 = h("div", "qmap");
    const root2 = h("div", "qmap-root");
    root2.append(h("div", "qmap-root-name", "\u8D44\u8D28\u8DEF\u7EBF\u56FE \xB7 2026-11"));
    root2.append(h("div", "qmap-root-sub", `${items.length} \u9879 \xB7 6 \u6761\u7EBF`));
    map2.append(root2);
    const seen = /* @__PURE__ */ new Set();
    for (const line of LINES) {
      const list2 = line.ids.map((id) => items.find((q) => q.id === id)).filter(Boolean);
      list2.forEach((q) => seen.add(q.id));
      if (list2.length) map2.append(branchView(line.title, list2));
    }
    const rest = items.filter((q) => !seen.has(q.id));
    if (rest.length) map2.append(branchView("\u5176\u4ED6", rest));
    page.append(map2);
    return page;
  }

  // ../政策库/00_索引/index.json
  var __default = {
    schema: 1,
    generated_at: "2026-11-16",
    library_root: "\u653F\u7B56\u5E93",
    documents: [
      {
        doc_id: "SH-2026-e3b0c442",
        title: "\u5173\u4E8E2026\u5E74\u5EA6\u5949\u8D24\u533A\u4F01\u4E1A\u6280\u672F\u6539\u9020\u4E13\u9879\u9A8C\u6536\uFF08\u7B2C\u4E8C\u6279\uFF09\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u4F01\u4E1A\u670D\u52A1\u4E91\xB7\u653F\u7B56\u77E5\u8BC6\u5E93",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-22",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "",
        source_url: "https://fxcy.67156715.com/index/sbdetail/id/1318.html",
        source_name: "\u4E0A\u6D77\u5E02\u4F01\u4E1A\u670D\u52A1\u4E91\xB7\u653F\u7B56\u77E5\u8BC6\u5E93",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-22_\u4E0A\u6D77\u5E02\u4F01\u4E1A\u670D\u52A1\u4E91\xB7\u653F\u7B56\u77E5\u8BC6\u5E93_\u5173\u4E8E2026\u5E74\u5EA6\u5949\u8D24\u533A\u4F01\u4E1A\u6280\u672F\u6539\u9020\u4E13\u9879\u9A8C\u6536\uFF08\u7B2C\u4E8C\u6279\uFF09\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-22_\u4E0A\u6D77\u5E02\u4F01\u4E1A\u670D\u52A1\u4E91\xB7\u653F\u7B56\u77E5\u8BC6\u5E93_\u5173\u4E8E2026\u5E74\u5EA6\u5949\u8D24\u533A\u4F01\u4E1A\u6280\u672F\u6539\u9020\u4E13\u9879\u9A8C\u6536\uFF08\u7B2C\u4E8C\u6279\uFF09\u7684\u901A\u77E5/content.md",
        original_path: "",
        hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-77b6858a",
        title: "\u4E24\u90E8\u95E8\u5173\u4E8E\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5",
        issuer: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        doc_number: "\u5DE5\u4FE1\u90E8\u8054\u6D88\u8D39\u30142026\u3015252\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6",
          "\u7F51\u4FE1"
        ],
        business_line: [],
        publish_date: "2026-11-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8 \u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5 \u5DE5\u4FE1\u90E8\u8054\u6D88\u8D39\u30142026\u3015252\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u3001\u5E02\u573A\u76D1\u7BA1\u4E3B\u7BA1\u90E8\u95E8\uFF1A \u73B0\u5C06\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\uFF0C\u8BA4\u771F\u6293\u597D\u843D\u5B9E\u3002 \u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8 \u5E02\u573A\u76D1\u7BA1\u603B\u5C40 2026\u5E7410\u670815\u65E5",
        source_url: "https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/art/2026/art_bd11a0d16a61477883db13ac4d6cc889.html",
        source_name: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-16_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u4E24\u90E8\u95E8\u5173\u4E8E\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-16_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u4E24\u90E8\u95E8\u5173\u4E8E\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-16_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u4E24\u90E8\u95E8\u5173\u4E8E\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5/original.html",
        hash: "77b6858acf6d7a09395daaada84f2e72698a585eae32ef4a0e9a2c15b2a4187c",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-3ddba2ed",
        title: "\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u3001\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u8054\u5408\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u52A0\u5FEB\u63A8\u52A8\u8F7B\u5DE5\u4E1A\u5411\u667A\u80FD\u5316\u3001\u7EFF\u8272\u5316\u3001\u878D\u5408\u5316\u5168\u9762\u8F6C\u578B",
        issuer: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u89C4\u5212",
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-11-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4E3A\u8D2F\u5F7B\u843D\u5B9E\u515A\u4E2D\u592E\u3001\u56FD\u52A1\u9662\u6807\u51C6\u5316\u5DE5\u4F5C\u6218\u7565\u90E8\u7F72\uFF0C\u8FDB\u4E00\u6B65\u53D1\u6325\u6807\u51C6\u5728\u8F7B\u5DE5\u4E1A\u589E\u54C1\u79CD\u3001\u63D0\u54C1\u8D28\u3001\u521B\u54C1\u724C\u4E2D\u7684\u5F15\u9886\u6027\u4F5C\u7528\uFF0C\u52A0\u5FEB\u63A8\u52A8\u8F7B\u5DE5\u4E1A\u5411\u667A\u80FD\u5316\u3001\u7EFF\u8272\u5316\u3001\u878D\u5408\u5316\u5168\u9762\u8F6C\u578B\uFF0C\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u4F1A\u540C\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u8FD1\u65E5\u8054\u5408\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u300A\u5B9E\u65BD\u65B9\u6848\u300B\uFF09\u3002 \u8FD1\u5E74\u6765\uFF0C\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u59CB\u7EC8\u575A\u6301\u5C06\u6807\u51C6\u5316\u5DE5\u4F5C\u4F5C\u4E3A\u91CD\u8981\u6293\u624B\uFF0C\u6301\u7EED\u4F18\u5316\u6807\u51C6\u4F53\u7CFB\uFF0C\u52A0\u5FEB\u884C\u4E1A\u6025\u9700\u6807\u51C6\u4F9B\u7ED9\uFF0C\u4E3A\u8F7B\u5DE5\u4E1A\u6DF1\u5165\u5B9E\u65BD\u201C\u4E09\u54C1\u201D\u6218\u7565\u3001\u5EFA\u8BBE\u73B0\u4EE3\u5316\u4EA7\u4E1A\u4F53\u7CFB\u63D0\u4F9B\u4E86\u5F3A\u6709\u529B\u7684\u6280\u672F\u652F\u6491\u3002\u622A\u81F3202\u2026",
        source_url: "https://www.miit.gov.cn/xwfb/gxdt/sjdt/art/2026/art_50a1794dc8114a898bd1c9ebcdc0b30c.html",
        source_name: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-16_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u3001\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u8054\u5408\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u52A0\u5FEB\u63A8\u52A8\u8F7B\u5DE5\u4E1A\u5411\u667A\u80FD\u5316\u3001\u7EFF\u8272\u5316\u3001\u878D\u5408\u5316\u5168",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-16_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u3001\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u8054\u5408\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u52A0\u5FEB\u63A8\u52A8\u8F7B\u5DE5\u4E1A\u5411\u667A\u80FD\u5316\u3001\u7EFF\u8272\u5316\u3001\u878D\u5408\u5316\u5168/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-16_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u3001\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u8054\u5408\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u52A0\u5FEB\u63A8\u52A8\u8F7B\u5DE5\u4E1A\u5411\u667A\u80FD\u5316\u3001\u7EFF\u8272\u5316\u3001\u878D\u5408\u5316\u5168/original.html",
        hash: "3ddba2ed2e9cb297e72d21084e689316751cc0a2f0439371926958ff586fca1a",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-f831623b",
        title: "2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u4E13\u9879\u8D44\u91D1\u62E8\u4ED8\u540D\u5355\u516C\u793A",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u6839\u636E\u300A\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\u300B\uFF0C\u7ECF\u81EA\u4E3B\u7533\u62A5\u3001\u4E13\u5BB6\u8BC4\u5BA1\u7B49\u7A0B\u5E8F\uFF0C\u5E76\u7ECF\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u7814\u7A76\u51B3\u5B9A\uFF0C\u62DF\u62E8\u4ED82026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u4E13\u9879\u8D44\u91D1\uFF0C\u5BF9\u8C61\u4E3A\u4EE5\u4E0B10\u5BB6\u673A\u6784: \u4E0A\u6D77\u4E13\u5229\u5546\u6807\u4E8B\u52A1\u6240\u6709\u9650\u516C\u53F8\u3001 \u4E0A\u6D77\u5F3C\u5174\u5F8B\u5E08\u4E8B\u52A1\u6240\u3001 \u4E0A\u6D77\u6C49\u58F0\u77E5\u8BC6\u4EA7\u6743\u4EE3\u7406\u6709\u9650\u516C\u53F8\u3001 \u4E0A\u6D77\u7533\u6C47\u4E13\u5229\u4EE3\u7406\u6709\u9650\u516C\u53F8\u3001 \u4E0A\u6D77\u6052\u6167\u77E5\u8BC6\u4EA7\u6743\u4EE3\u7406\u4E8B\u52A1\u6240\uFF08\u7279\u6B8A\u666E\u901A\u5408\u4F19\uFF09\u3001 \u4E0A\u6D77\u7855\u529B\u77E5\u8BC6\u4EA7\u6743\u4EE3\u7406\u4E8B\u52A1\u6240\uFF08\u666E\u901A\u5408\u4F19\uFF09\u3001 \u4E0A\u6D77\u5143\u597D\u77E5\u8BC6\u4EA7\u6743\u4EE3\u7406\u6709\u9650\u516C\u53F8\u3001 \u4E0A\u6D77\u6052\u9510\u4F73\u77E5\u8BC6\u4EA7\u6743\u4EE3\u7406\u4E8B\u52A1\u6240\uFF08\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20261116/109785712a35496da9438922c50e3576.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-16_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u4E13\u9879\u8D44\u91D1\u62E8\u4ED8\u540D\u5355\u516C\u793A",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-16_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u4E13\u9879\u8D44\u91D1\u62E8\u4ED8\u540D\u5355\u516C\u793A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-16_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u4E13\u9879\u8D44\u91D1\u62E8\u4ED8\u540D\u5355\u516C\u793A/original.html",
        hash: "f831623bb91f0290475aeeff9887df0058e9ab5cb094f193c55d043e53ba1913",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-1838217b",
        title: "2026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u96C6\u4E2D\u6258\u7BA1\u9879\u76EE\u516C\u793A",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u7EFC\u5408"
        ],
        business_line: [],
        publish_date: "2026-11-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u300A\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u96C6\u4E2D\u6258\u7BA1\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5\u300B\u6709\u5173\u8981\u6C42\uFF0C\u7ECF\u8FC7\u533A\u77E5\u8BC6\u4EA7\u6743\u5C40\u63A8\u8350\u7533\u62A5\u3001\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u4E13\u5BB6\u8BC4\u5BA1\u7B49\u7A0B\u5E8F\uFF0C\u62DF\u786E\u5B9A\u4E0A\u6D77\u542F\u8FEA\u521B\u4E1A\u5B75\u5316\u5668\u6709\u9650\u516C\u53F8\u7B4939\u5BB6\u5355\u4F4D\u4E3A2026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u96C6\u4E2D\u6258\u7BA1\u9879\u76EE\u627F\u62C5\u5355\u4F4D\uFF08\u5177\u4F53\u540D\u5355\u9644\u540E\uFF09\u3002 \u73B0\u5BF9\u4EE5\u4E0A\u4E8B\u9879\u8FDB\u884C\u516C\u793A\uFF0C\u516C\u793A\u671F\u4E3A2026\u5E7411\u670816\u65E5\u81F320\u65E5\uFF0C\u5982\u5BF9\u516C\u793A\u60C5\u51B5\u6709\u5F02\u8BAE\uFF0C\u8BF7\u4E0E\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u77E5\u8BC6\u4EA7\u6743\u8FD0\u7528\u4FC3\u8FDB\u5904\u8054\u7CFB\u3002 \u8054\u7CFB\u4EBA\uFF1A\u5F20\u71D5\u5C71 \u8054\u7CFB\u7535\u8BDD\uFF1A021-2317\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20261116/711bba5f84334c7581048f5ee5a59053.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-16_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_2026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u96C6\u4E2D\u6258\u7BA1\u9879\u76EE\u516C\u793A",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-16_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_2026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u96C6\u4E2D\u6258\u7BA1\u9879\u76EE\u516C\u793A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-16_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_2026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u96C6\u4E2D\u6258\u7BA1\u9879\u76EE\u516C\u793A/original.html",
        hash: "1838217b046b8986b244a79f7053cc5c31434434d75c0e59b37160f08670d0e1",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-441bc2d6",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 \u6C5F\u82CF\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 \u6D59\u6C5F\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 \u5B89\u5FBD\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u957F\u6C5F\u4E09\u89D2\u6D32\u533A\u57DF\u534F\u540C\u56E2\u4F53\u6807\u51C6\u5DE5\u4F5C\u6307\u5F15\uFF08\u8BD5\u884C\uFF09\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-11-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E0A\u6D77\u5E02\u3001\u6C5F\u82CF\u7701\u3001\u6D59\u6C5F\u7701\u3001\u5B89\u5FBD\u7701\u5404\u6709\u5173\u884C\u653F\u4E3B\u7BA1\u90E8\u95E8\uFF0C\u5404\u56E2\u4F53\u6807\u51C6\u7EC4\u7EC7\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u56FD\u5BB6\u6807\u51C6\u5316\u53D1\u5C55\u7EB2\u8981\u300B\u300A\u957F\u6C5F\u4E09\u89D2\u6D32\u533A\u57DF\u4E00\u4F53\u5316\u53D1\u5C55\u89C4\u5212\u7EB2\u8981\u300B\u5173\u4E8E\u5EFA\u7ACB\u533A\u57DF\u534F\u540C\u6807\u51C6\u4F53\u7CFB\u7684\u90E8\u7F72\u8981\u6C42\uFF0C\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u3001\u6C5F\u82CF\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u3001\u6D59\u6C5F\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u3001\u5B89\u5FBD\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u8054\u5408\u5236\u5B9A\u4E86\u300A\u957F\u6C5F\u4E09\u89D2\u6D32\u533A\u57DF\u534F\u540C\u56E2\u4F53\u6807\u51C6\u5DE5\u4F5C\u6307\u5F15\uFF08\u8BD5\u884C\uFF09\u300B\u3002\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\uFF0C\u56E0\u5730\u5236\u5B9C\u7EC4\u7EC7\u5B9E\u65BD\u3002 \u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 \u6C5F\u82CF\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 \u6D59\u6C5F\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 \u5B89\u5FBD\u7701\u5E02\u573A\u76D1\u2026",
        source_url: "https://scjgj.sh.gov.cn/912/20261116/2c984a72a0c9d5ff01a1e3ac8a1e6c93.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-16_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u6C5F\u82CF\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u6D59\u6C5F\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u5B89\u5FBD\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u957F\u6C5F\u4E09\u89D2\u6D32\u533A\u57DF\u534F\u540C\u56E2",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-16_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u6C5F\u82CF\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u6D59\u6C5F\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u5B89\u5FBD\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u957F\u6C5F\u4E09\u89D2\u6D32\u533A\u57DF\u534F\u540C\u56E2/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-16_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u6C5F\u82CF\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u6D59\u6C5F\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u5B89\u5FBD\u7701\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u957F\u6C5F\u4E09\u89D2\u6D32\u533A\u57DF\u534F\u540C\u56E2/original.html",
        hash: "441bc2d63da85b5e2d0386bba0a51d0d98b5e5b53bcfcabf996d46f53953bb28",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-2e05c829",
        title: "\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u6D88\u8D39\u54C1\u5DE5\u4E1A\u53F8\u8D1F\u8D23\u540C\u5FD7\u5C31\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u5F00\u5C55\u89E3\u8BFB",
        issuer: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u89E3\u8BFB",
        subtype: "\u6807\u51C6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2026-11-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 2,
        summary: "\u8FD1\u65E5\uFF0C\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u3001\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u8054\u5408\u5370\u53D1\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u300A\u5B9E\u65BD\u65B9\u6848\u300B\uFF09\u3002\u4E3A\u4FBF\u4E8E\u5404\u6709\u5173\u90E8\u95E8\u3001\u884C\u4E1A\u534F\u4F1A\u3001\u8F7B\u5DE5\u4F01\u4E1A\u66F4\u597D\u8D2F\u5F7B\u843D\u5B9E\u300A\u5B9E\u65BD\u65B9\u6848\u300B\uFF0C\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u6D88\u8D39\u54C1\u5DE5\u4E1A\u53F8\u8D1F\u8D23\u540C\u5FD7\u5C31\u6709\u5173\u5185\u5BB9\u89E3\u8BFB\u5982\u4E0B\uFF1A \u4E00\u3001\u300A\u5B9E\u65BD\u65B9\u6848\u300B\u51FA\u53F0\u7684\u80CC\u666F\u662F\u4EC0\u4E48\uFF1F \u515A\u4E2D\u592E\u3001\u56FD\u52A1\u9662\u9AD8\u5EA6\u91CD\u89C6\u6807\u51C6\u5316\u5DE5\u4F5C\uFF0C\u4F5C\u51FA\u7CFB\u5217\u5DE5\u4F5C\u90E8\u7F72\u3002\u515A\u7684\u4E8C\u5341\u5C4A\u4E09\u4E2D\u5168\u4F1A\u6307\u51FA\u201C\u4EE5\u56FD\u5BB6\u6807\u51C6\u63D0\u5347\u5F15\u9886\u4F20\u7EDF\u4EA7\u4E1A\u4F18\u5316\u5347\u7EA7\uFF0C\u652F\u6301\u4F01\u4E1A\u7528\u6570\u667A\u6280\u672F\u3001\u7EFF\u8272\u6280\u672F\u6539\u9020\u63D0\u5347\u4F20\u7EDF\u4EA7\u4E1A\u200C\u201D\uFF0C\u300A\u4E2D\u5171\u4E2D\u592E\u5173\u4E8E\u5236\u2026",
        source_url: "https://www.miit.gov.cn/zwgk/zcjd/art/2026/art_da692a4c71b5487a8dc9a590409f68a4.html",
        source_name: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u89E3\u8BFB/2026-11-16_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u6D88\u8D39\u54C1\u5DE5\u4E1A\u53F8\u8D1F\u8D23\u540C\u5FD7\u5C31\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u5F00\u5C55\u89E3\u8BFB",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u89E3\u8BFB/2026-11-16_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u6D88\u8D39\u54C1\u5DE5\u4E1A\u53F8\u8D1F\u8D23\u540C\u5FD7\u5C31\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u5F00\u5C55\u89E3\u8BFB/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u89E3\u8BFB/2026-11-16_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u6D88\u8D39\u54C1\u5DE5\u4E1A\u53F8\u8D1F\u8D23\u540C\u5FD7\u5C31\u300A\u4EE5\u6807\u51C6\u63D0\u5347\u5F15\u9886\u8F7B\u5DE5\u4E1A\u4F18\u5316\u5347\u7EA7\u5B9E\u65BD\u65B9\u6848\u300B\u5F00\u5C55\u89E3\u8BFB/original.html",
        hash: "2e05c82903053a1de2c5ff77ea12ceecb09634863dfb87696854a27f4874c3d5",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "RES-2026-37e8be51",
        title: "\u534E\u4E3A\u52A0\u7801\u5177\u8EAB\u667A\u80FD\uFF0C\u5207\u5165\u6E05\u626B\u673A\u5668\u4EBA\u4E1A\u52A1",
        issuer: "\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280",
        doc_number: "",
        level: "\u7814\u7A76",
        type: "\u65B0\u95FB",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u672C\u4F53"
        ],
        publish_date: "2026-11-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 2,
        summary: "\u534E\u4E3A\u6B63\u5728\u5C06\u4EBA\u5DE5\u667A\u80FD\u5E03\u5C40\u4ECE\u6570\u5B57\u4E16\u754C\u5EF6\u4F38\u81F3\u7269\u7406\u4E16\u754C\u3002 11\u670816\u65E5\uFF0C\u534E\u4E3A\u4E91\u5BA3\u5E03\uFF0C\u4E0E\u73AF\u536B\u88C5\u5907\u4F01\u4E1A\u798F\u9F99\u9A6C\u8054\u5408\u7814\u5236\u7684\u65B0\u4E00\u4EE3\u667A\u80FD\u6E05\u626B\u673A\u5668\u4EBA\u542F\u52A8\u9884\u552E\u3002\u5176\u4E2D\uFF0C\u534E\u4E3A\u4E91\u5C06\u4E3A\u4EA7\u54C1\u63D0\u4F9BCloudRobo\u5F00\u53D1\u5DE5\u5177\u94FE\u3001\u611F\u77E5\u4E0E\u89C4\u5212\u6A21\u578B\u3001Agentic\u8FD0\u884C\u5E73\u53F0\u53CA\u6607\u817E\u4E91\u7B97\u529B\u3002\u8BE5\u673A\u5668\u4EBA\u8FD8\u5F15\u5165\u4E16\u754C\u6A21\u578B\uFF0C\u4F7F\u5176\u4E0D\u4EC5\u80FD\u591F\u8BC6\u522B\u73AF\u5883\uFF0C\u8FD8\u80FD\u5BF9\u590D\u6742\u52A8\u6001\u7269\u7406\u7A7A\u95F4\u8FDB\u884C\u63A8\u6F14\u548C\u672A\u6765\u72B6\u6001\u9884\u6D4B\u3002 \u5F53\u5929\uFF0C\u534E\u4E3A\u4E91\u6B63\u5F0F\u53D1\u5E03\u5E76\u5F00\u6E90\u6607\u817E\u539F\u751F\u5177\u8EAB\u4E16\u754C\u6A21\u578BCloudRobo-WM1.2\uFF0C\u8FDB\u4E00\u6B65\u5411\u673A\u5668\u4EBA\u4EA7\u4E1A\u94FE\u5EF6\u4F38\u3002\u2026",
        source_url: "https://www.yicai.com/news/103442130.html",
        source_name: "\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280",
        source_tier: "L3",
        folder: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-16_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_\u534E\u4E3A\u52A0\u7801\u5177\u8EAB\u667A\u80FD\uFF0C\u5207\u5165\u6E05\u626B\u673A\u5668\u4EBA\u4E1A\u52A1",
        path: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-16_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_\u534E\u4E3A\u52A0\u7801\u5177\u8EAB\u667A\u80FD\uFF0C\u5207\u5165\u6E05\u626B\u673A\u5668\u4EBA\u4E1A\u52A1/content.md",
        original_path: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-16_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_\u534E\u4E3A\u52A0\u7801\u5177\u8EAB\u667A\u80FD\uFF0C\u5207\u5165\u6E05\u626B\u673A\u5668\u4EBA\u4E1A\u52A1/original.html",
        hash: "37e8be5122eae59f6373f8a1f59586642abcbb360da243609a4e1c37abb34142",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "RES-2026-8dac7b36",
        title: "\u777F\u5C14\u66FC\u667A\u80FD\u90D1\u968F\u5175\uFF1A\u8D28\u91CF\u3001\u7ECF\u6D4E\u6027\u3001\u7A33\u5B9A\u6027\u662F\u673A\u5668\u4EBA\u843D\u5730\u4E09\u5927\u6807\u51C6",
        issuer: "\u91CF\u5B50\u4F4D",
        doc_number: "",
        level: "\u7814\u7A76",
        type: "\u65B0\u95FB",
        subtype: "\u6807\u51C6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u6807\u51C6"
        ],
        business_line: [
          "\u672C\u4F53"
        ],
        publish_date: "2026-11-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 2,
        summary: "\u5177\u8EAB\u667A\u80FD\u7684\u771F\u6B63\u4EF7\u503C\u662F\u201C\u628A\u4EBA\u7684\u7ECF\u9A8C\u3001\u6280\u80FD\u590D\u523B\u51FA\u6765\u201D",
        source_url: "https://www.qbitai.com/2026/11/510542.html",
        source_name: "\u91CF\u5B50\u4F4D",
        source_tier: "L3",
        folder: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-16_\u91CF\u5B50\u4F4D_\u777F\u5C14\u66FC\u667A\u80FD\u90D1\u968F\u5175\uFF1A\u8D28\u91CF\u3001\u7ECF\u6D4E\u6027\u3001\u7A33\u5B9A\u6027\u662F\u673A\u5668\u4EBA\u843D\u5730\u4E09\u5927\u6807\u51C6",
        path: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-16_\u91CF\u5B50\u4F4D_\u777F\u5C14\u66FC\u667A\u80FD\u90D1\u968F\u5175\uFF1A\u8D28\u91CF\u3001\u7ECF\u6D4E\u6027\u3001\u7A33\u5B9A\u6027\u662F\u673A\u5668\u4EBA\u843D\u5730\u4E09\u5927\u6807\u51C6/content.md",
        original_path: "",
        hash: "8dac7b36179bb1932160c449d1d54bc9d8a96e5010b95edac613976eb7ae84a8",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-b2520376",
        title: "\u4E2D\u56FD\u673A\u68B0\u5DE5\u4E1A\u96C6\u56E2\u6709\u9650\u516C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5173\u952E\u57FA\u7840\u4EF6\u53CA\u5236\u9020\u5DE5\u827A\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u8D22\u653F\u91D1\u878D",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-11-14",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u79D1\u6280\u5385\uFF08\u59D4\u3001\u5C40\uFF09\uFF0C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u79D1\u6280\u5C40\uFF0C\u56FD\u52A1\u9662\u5404\u6709\u5173\u90E8\u95E8\uFF0C\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u7BA1\u7406\u6682\u884C\u529E\u6CD5\u300B\uFF08\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7\uFF09\u76F8\u5173\u8981\u6C42\uFF0C\u73B0\u5C31\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5173\u952E\u57FA\u7840\u4EF6\u53CA\u5236\u9020\u5DE5\u827A\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\u3002 \u4E00\u3001\u9879\u76EE\u7EC4\u7EC7\u7533\u62A5\u5DE5\u4F5C\u6D41\u7A0B 1.\u7533\u62A5\u5355\u4F4D\u6839\u636E\u9879\u76EE\u7533\u62A5\u6307\u5357\uFF0C\u4EE5\u9879\u76EE\u5F62\u5F0F\u7EC4\u7EC7\u7533\u62A5\uFF0C\u9879\u76EE\u53EF\u4E0B\u8BBE\u8BFE\u9898\u3002\u9879\u76EE\u5E94\u6574\u4F53\u7533\u62A5\uFF0C\u987B\u8986\u76D6\u76F8\u5E94\u6307\u5357\u65B9\u5411\u7684\u5168\u90E8\u7814\u7A76\u5185\u5BB9\u548C\u8003\u6838\u6307\u6807\u3002\u9879\u76EE\u8BBE\u2026",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261114/5936.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-14_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u4E2D\u56FD\u673A\u68B0\u5DE5\u4E1A\u96C6\u56E2\u6709\u9650\u516C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5173\u952E\u57FA\u7840\u4EF6\u53CA\u5236\u9020\u5DE5\u827A\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-14_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u4E2D\u56FD\u673A\u68B0\u5DE5\u4E1A\u96C6\u56E2\u6709\u9650\u516C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5173\u952E\u57FA\u7840\u4EF6\u53CA\u5236\u9020\u5DE5\u827A\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-14_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u4E2D\u56FD\u673A\u68B0\u5DE5\u4E1A\u96C6\u56E2\u6709\u9650\u516C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5173\u952E\u57FA\u7840\u4EF6\u53CA\u5236\u9020\u5DE5\u827A\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A/original.html",
        hash: "b2520376682e1058224903b22e0939af649795e11b54ddc7fecd503ecace72f8",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-2603c2be",
        title: "\u4E0A\u6D77\u5E02\u5DE5\u4E1A\u901A\u4FE1\u4E1A\u7528\u80FD\u8BBE\u5907\u66F4\u65B0\u4E13\u9879\u6276\u6301\u8BA1\u5212\u516C\u793A\uFF082025\u5E74\u5EA6\u7B2C\u4E09\u6279\uFF09",
        issuer: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        doc_number: "\u6CAA\u7ECF\u4FE1\u89C4\u8303\u30142025\u30151\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u7F51\u4FE1",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-14",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u6839\u636E\u300A\u4E0A\u6D77\u5E02\u5DE5\u4E1A\u901A\u4FE1\u4E1A\u7528\u80FD\u8BBE\u5907\u66F4\u65B0\u4E13\u9879\u6276\u6301\u5B9E\u65BD\u7EC6\u5219\u300B\uFF08\u6CAA\u7ECF\u4FE1\u89C4\u8303\u3014 2025 \u3015 1 \u53F7\uFF09 \u548C\u300A\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u5F00\u5C55 2025 \u5E74\u5EA6\u4E0A\u6D77\u5E02\u5DE5\u4E1A\u901A\u4FE1\u4E1A\u7528\u80FD\u8BBE\u5907\u66F4\u65B0\u4E13\u9879\u6276\u6301\u8D44\u91D1\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5\u300B\uFF08\u6CAA\u7ECF\u4FE1\u7EFF \u3014 2025 \u3015 72 \u53F7\uFF09 \u7B49\u6587\u4EF6\u8981\u6C42\uFF0C\u6211\u59D4\u7EC4\u7EC7\u5F00\u5C55\u4E86 \u672C\u5E02 \u5DE5\u4E1A\u901A\u4FE1\u4E1A 2025 \u5E74\u5EA6\u7B2C\u4E09\u6279 \u7528\u80FD\u8BBE\u5907\u66F4\u65B0\u4E13\u9879\u6276\u6301\u8D44\u91D1\u9879\u76EE\u7533\u62A5\u4E0E\u5BA1\u6838\u5DE5\u4F5C\u3002 \u7ECF\u5BA1\u6838\uFF0C\u5171\u6709 77 \u5BB6\u4F01\u4E1A \u5217\u5165\u672C\u6279\u4E13\u9879\u8D44\u91D1\u652F\u6301\u8303\u56F4 \uFF0C \u73B0\u5C06 \u540D\u5355 \u4E88\u4EE5\u516C\u793A\uFF0C\u672C\u6B21\u62DF\u2026",
        source_url: "https://sheitc.sh.gov.cn/gg/20261114/2e33754519024d98b7b6f5330f49baa3.html",
        source_name: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-14_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u5DE5\u4E1A\u901A\u4FE1\u4E1A\u7528\u80FD\u8BBE\u5907\u66F4\u65B0\u4E13\u9879\u6276\u6301\u8BA1\u5212\u516C\u793A\uFF082025\u5E74\u5EA6\u7B2C\u4E09\u6279\uFF09",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-14_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u5DE5\u4E1A\u901A\u4FE1\u4E1A\u7528\u80FD\u8BBE\u5907\u66F4\u65B0\u4E13\u9879\u6276\u6301\u8BA1\u5212\u516C\u793A\uFF082025\u5E74\u5EA6\u7B2C\u4E09\u6279\uFF09/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-14_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u5DE5\u4E1A\u901A\u4FE1\u4E1A\u7528\u80FD\u8BBE\u5907\u66F4\u65B0\u4E13\u9879\u6276\u6301\u8BA1\u5212\u516C\u793A\uFF082025\u5E74\u5EA6\u7B2C\u4E09\u6279\uFF09/original.html",
        hash: "2603c2be2314f5d0732312be3e128475f6ef9313f2af446f3ddab3211af28559",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "RES-2026-2826e514",
        title: "AI\u8FDB\u5316\u901F\u9012 | OpenAI\u8F6C\u5411\u901A\u7528AI\u6A21\u578B\u76F4\u63A5\u63A7\u5236\u673A\u5668\u4EBA",
        issuer: "\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280",
        doc_number: "",
        level: "\u7814\u7A76",
        type: "\u65B0\u95FB",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u573A\u666F"
        ],
        publish_date: "2026-11-14",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 2,
        summary: "\u2460OpenAI\u8F6C\u5411\u901A\u7528AI\u6A21\u578B\u76F4\u63A5\u63A7\u5236\u673A\u5668\u4EBA\uFF0C\u4E0D\u518D\u5355\u72EC\u5F00\u53D1\u4E13\u7528\u6A21\u578B\u7684\u4FE1\u6E90\uFF1B \u2461DeepSeek\u53D1\u5E03\u5168\u5BB6\u6876\u5E94\u7528API\uFF1B \u2462Marvell\u5C06\u5C55\u793AAI\u57FA\u7840\u8BBE\u65BD\u4E92\u8054\u53CA\u5185\u5B58\u6280\u672F\uFF0C\u805A\u7126\u8DE8\u673A\u67B6\u6269\u5C55\u3002",
        source_url: "https://www.yicai.com/news/103440842.html",
        source_name: "\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280",
        source_tier: "L3",
        folder: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-14_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_AI\u8FDB\u5316\u901F\u9012_OpenAI\u8F6C\u5411\u901A\u7528AI\u6A21\u578B\u76F4\u63A5\u63A7\u5236\u673A\u5668\u4EBA",
        path: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-14_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_AI\u8FDB\u5316\u901F\u9012_OpenAI\u8F6C\u5411\u901A\u7528AI\u6A21\u578B\u76F4\u63A5\u63A7\u5236\u673A\u5668\u4EBA/content.md",
        original_path: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-14_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_AI\u8FDB\u5316\u901F\u9012_OpenAI\u8F6C\u5411\u901A\u7528AI\u6A21\u578B\u76F4\u63A5\u63A7\u5236\u673A\u5668\u4EBA/original.html",
        hash: "2826e514f963fa2533baf8c2fb6fd1bce2e0305c04c42f36a15ba24f6e76e930",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-c48f1216",
        title: "\u5173\u4E8E\u5F81\u96C6\u201C\u4EBA\u5DE5\u667A\u80FD+\u65B0\u6750\u6599\u201D\u76F8\u5173\u5DE5\u4F5C\u60C5\u51B5\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        doc_number: "\u6CAA\u7ECF\u4FE1\u8F6F\u30142025\u3015556\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u6570\u636E"
        ],
        publish_date: "2026-11-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u76F8\u5173\u5355\u4F4D\uFF1A \u4E3A\u8FDB\u4E00\u6B65\u843D\u5B9E\u300A\u4E0A\u6D77\u5E02\u52A0\u5FEB\u63A8\u52A8\u201CAI+\u5236\u9020\u201D\u53D1\u5C55\u7684\u5B9E\u65BD\u65B9\u6848\u300B\uFF08\u6CAA\u7ECF\u4FE1\u8F6F\u30142025\u3015556\u53F7\uFF09\u3001\u300A\u4E0A\u6D77\u5E02\u52A0\u5FEB\u57F9\u80B2\u6750\u6599\u667A\u80FD\u5F15\u64CE\u53D1\u5C55\u4E13\u9879\u65B9\u6848\uFF082025\uFF0D2027\u5E74\uFF09\u300B\uFF08\u6CAA\u7ECF\u4FE1\u65B0\u30142024\u3015776\u53F7\uFF09\u8981\u6C42\uFF0C\u66F4\u597D\u63A8\u52A8\u4EBA\u5DE5\u667A\u80FD\u8D4B\u80FD\u65B0\u6750\u6599\u7814\u53D1\u5236\u9020\u3001\u5E94\u7528\uFF0C\u73B0\u7EE7\u7EED\u5F81\u96C6\u201C\u4EBA\u5DE5\u667A\u80FD+\u65B0\u6750\u6599\u201D\u76F8\u5173\u5DE5\u4F5C\u60C5\u51B5\u3002\u5F81\u96C6\u5185\u5BB9\u5305\u62EC\uFF1A\u4E00\u662F\u65B0\u6750\u6599\u9886\u57DF\u5782\u7C7B\u5927\u6A21\u578B\u53CA\u667A\u80FD\u4F53\u7CFB\u7EDF\u7684\u5EFA\u8BBE\u53CA\u5347\u7EA7\u8FED\u4EE3\u60C5\u51B5\uFF1B\u4E8C\u662F\u65B0\u6750\u6599\u9886\u57DF\u5BF9AI\u7684\u9700\u6C42\u60C5\u51B5\uFF0C\u5305\u62EC\u9488\u5BF9\u5E94\u7528\u573A\u666F\u7684\u9700\u6C42\uFF08\u8FD0\u7528AI\u8D4B\u80FD\u65B0\u6750\u6599\u2026",
        source_url: "https://sheitc.sh.gov.cn/gg/20261113/b707aebc334b43c7abc4845cbe1597fc.html",
        source_name: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-13_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u5173\u4E8E\u5F81\u96C6\u201C\u4EBA\u5DE5\u667A\u80FD+\u65B0\u6750\u6599\u201D\u76F8\u5173\u5DE5\u4F5C\u60C5\u51B5\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-13_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u5173\u4E8E\u5F81\u96C6\u201C\u4EBA\u5DE5\u667A\u80FD+\u65B0\u6750\u6599\u201D\u76F8\u5173\u5DE5\u4F5C\u60C5\u51B5\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-13_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u5173\u4E8E\u5F81\u96C6\u201C\u4EBA\u5DE5\u667A\u80FD+\u65B0\u6750\u6599\u201D\u76F8\u5173\u5DE5\u4F5C\u60C5\u51B5\u7684\u901A\u77E5/original.html",
        hash: "c48f1216af1291877e5cdeaa44b0d08c3a8676de2ae27a928d36a6d7a791ab1e",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-5a9464ef",
        title: "\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u91CD\u5927\u9700\u6C42\u5BFC\u5411\u7684\u6570\u5B66\u7406\u8BBA\u53CA\u5E94\u7528\u201D\u7B49\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-11-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u56FD\u5BB6\u81EA\u7136\u79D1\u5B66\u57FA\u91D1\u59D4\u5458\u4F1A\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u91CD\u5927\u9700\u6C42\u5BFC\u5411\u7684\u6570\u5B66\u7406\u8BBA\u53CA\u5E94\u7528\u201D\u7B49\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5\u300B\u6709\u5173\u8981\u6C42\uFF0C\u4E3A\u505A\u597D\u672C\u6279\u6B21\u9879\u76EE\u7684\u7533\u62A5\u53CA\u63A8\u8350\u5DE5\u4F5C\uFF0C\u7279\u901A\u77E5\u5982\u4E0B\u3002 \u8BF7\u5404\u7533\u62A5\u5355\u4F4D\u6309\u56FD\u5BB6\u81EA\u7136\u79D1\u5B66\u57FA\u91D1\u59D4\u5458\u4F1A\u7533\u62A5\u901A\u77E5\u8981\u6C42\uFF0C\u901A\u8FC7\u56FD\u5BB6\u79D1\u6280\u7BA1\u7406\u4FE1\u606F\u7CFB\u7EDF\u516C\u5171\u670D\u52A1\u5E73\u53F0\uFF08https://service.most.gov.cn\uFF09\u8FDB\u884C\u7F51\u4E0A\u586B\u62A5\uFF0C\u7533\u62A5\u4E66\u4E2D\u6240\u9700\u7684\u9644\u4EF6\u6750\u6599\u5168\u90E8\u4EE5\u7535\u5B50\u626B\u63CF\u4EF6\u4E0A\u4F20\u3002\u7F51\u4E0A\u586B\u62A5\u7684\u7533\u62A5\u4E66\u5C06\u4F5C\u4E3A\u540E\u7EED\u5F62\u5F0F\u5BA1\u67E5\u548C\u9879\u76EE\u2026",
        source_url: "https://stcsm.sh.gov.cn/zwgk/kyjhxm/xmsb/20261113/5ded8c745d1e4d64a473cf186293d8b4.html",
        source_name: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-13_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u91CD\u5927\u9700\u6C42\u5BFC\u5411\u7684\u6570\u5B66\u7406\u8BBA\u53CA\u5E94\u7528\u201D\u7B49\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-13_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u91CD\u5927\u9700\u6C42\u5BFC\u5411\u7684\u6570\u5B66\u7406\u8BBA\u53CA\u5E94\u7528\u201D\u7B49\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-13_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u91CD\u5927\u9700\u6C42\u5BFC\u5411\u7684\u6570\u5B66\u7406\u8BBA\u53CA\u5E94\u7528\u201D\u7B49\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7684\u901A\u77E5/original.html",
        hash: "5a9464ef0d676003ae7a78aba4407b4d0c89fbd415f259fa8de3368520f415da",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-df0837e1",
        title: "\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5F15\u300B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u300A\u7533\u62A5\u6307\u5F15\u300B\uFF09\u6709\u5173\u8981\u6C42\uFF0C\u4E3A\u4F53\u7CFB\u5316\u57F9\u80B2\u98A0\u8986\u6027\u201C\u65B0\u7269\u79CD\u201D\u201C\u65B0\u8DEF\u7EBF\u201D\u201C\u65B0\u4E1A\u6001\u201D\uFF0C\u62A2\u5360\u79D1\u6280\u6218\u7565\u5236\u9AD8\u70B9\uFF0C\u638C\u63E1\u5168\u7403\u79D1\u6280\u7ADE\u4E89\u6218\u7565\u4E3B\u52A8\uFF0C\u73B0\u7EC4\u7EC7\u5F00\u5C55\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\uFF0C\u7279\u901A\u77E5\u5982\u4E0B\uFF1A \u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u9879\u5E38\u5E74\u5F00\u5C55\u591A\u6E20\u9053\u9879\u76EE\u5F81\u96C6\u3002\u8BF7\u5404\u7533\u62A5\u5355\u4F4D\u6309\u300A\u7533\u62A5\u6307\u5F15\u300B\u8981\u6C42\uFF0C\u56F4\u7ED5\u96C6\u6210\u7535\u8DEF\u4E0E\u5FAE\u7EB3\u7CFB\u7EDF\u3001\u4EBA\u5DE5\u667A\u80FD\u4E0E\u4FE1\u606F\u7CFB\u7EDF\u3001\u2026",
        source_url: "https://stcsm.sh.gov.cn/zwgk/kyjhxm/xmsb/20261113/692c95d8165b43709f6545462b93a36a.html",
        source_name: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-13_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-13_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-13_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7684\u901A\u77E5/original.html",
        hash: "df0837e12b88de73e8fddf5dc4be6182b69825ebb27b23c914725fb265cf0a44",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-7dee535e",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u201C\u5341\u4E94\u4E94\u201D\u65B0\u578B\u50A8\u80FD\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151565\u53F7)",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u7684\u901A\u77E5\u53D1\u6539\u80FD\u6E90\u30142026\u30151565\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u89C4\u5212"
        ],
        business_line: [],
        publish_date: "2026-11-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4 \u56FD\u5BB6\u80FD\u6E90\u5C40\u5173\u4E8E\u5370\u53D1 \u300A\u201C\u5341\u4E94\u4E94\u201D\u65B0\u578B\u50A8\u80FD\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5 \u53D1\u6539\u80FD\u6E90\u30142026\u30151565\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u53D1\u5C55\u6539\u9769\u59D4\u3001\u80FD\u6E90\u5C40\uFF0C\u5317\u4EAC\u5E02\u57CE\u5E02\u7BA1\u7406\u59D4\u5458\u4F1A\uFF0C\u56FD\u5BB6\u80FD\u6E90\u5C40\u5404\u6D3E\u51FA\u673A\u6784\uFF0C\u6709\u5173\u4E2D\u592E\u4F01\u4E1A\uFF1A \u73B0\u5C06\u300A\u201C\u5341\u4E94\u4E94\u201D\u65B0\u578B\u50A8\u80FD\u5B9E\u65BD\u65B9\u6848\u300B\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\uFF0C\u6293\u597D\u8D2F\u5F7B\u843D\u5B9E\u3002 \u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4 \u56FD \u5BB6 \u80FD \u6E90 \u5C40 2026\u5E7410\u670829\u65E5",
        source_url: "https://www.ndrc.gov.cn/xxgk/zcfb/tz/202611/t20261113_1408810.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-11-13_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u201C\u5341\u4E94\u4E94\u201D\u65B0\u578B\u50A8\u80FD\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151565\u53F7)",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-11-13_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u201C\u5341\u4E94\u4E94\u201D\u65B0\u578B\u50A8\u80FD\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151565\u53F7)/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-11-13_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u201C\u5341\u4E94\u4E94\u201D\u65B0\u578B\u50A8\u80FD\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151565\u53F7)/original.html",
        hash: "7dee535e4d62cb4bce726dc7fddab3bbc48fca07d367c2f682bc59b5e88cff66",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-d8771857",
        title: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u6807\u51C6\u521B\u65B0\u53F8\u5173\u4E8E\u5BF9\u7533\u8BF7\u627F\u62C5\u56FD\u9645\u6807\u51C6\u5316\u7EC4\u7EC7\u6280\u672F\u673A\u6784\u79D8\u4E66\u5904\u548C\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u6709\u5173\u60C5\u51B5\u8FDB\u884C\u516C\u793A\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "\u51FD\u30142026\u3015293\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5E02\u76D1\u6807\u521B\uFF08\u53F8\uFF09\u51FD\u30142026\u3015293\u53F7 \u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u6807\u51C6\u521B\u65B0\u53F8\u5173\u4E8E\u5F81\u96C6\u627F\u62C5\u56FD\u9645\u6807\u51C6\u7EC4\u7EC7\u6280\u672F\u673A\u6784\u79D8\u4E66\u5904\u548C\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u7684\u901A\u77E5\u300B\uFF08\u5E02\u76D1\u6807\u521B\uFF08\u53F8\uFF09\u51FD\u30142026\u3015250\u53F7\uFF09\u8981\u6C42\uFF0C\u7ECF\u5BA1\u6838\uFF0C\u73B0\u5BF9\u7B26\u5408\u7533\u62A5\u8981\u6C42\u76847\u5BB6\u5355\u4F4D\uFF08\u89C1\u9644\u4EF6\uFF09\u8FDB\u884C\u516C\u793A\u3002 \u4EFB\u4F55\u5355\u4F4D\u548C\u4E2A\u4EBA\u5728\u516C\u793A\u671F\u5185\u53EF\u5411\u6211\u53F8\u63D0\u51FA\u5F02\u8BAE\u6750\u6599\u53CA\u5FC5\u8981\u8BC1\u660E\uFF0C\u4EE5\u5355\u4F4D\u540D\u4E49\u63D0\u51FA\u5F02\u8BAE\u7684\u5E94\u52A0\u76D6\u672C\u5355\u4F4D\u516C\u7AE0\uFF0C\u4EE5\u4E2A\u4EBA\u540D\u4E49\u63D0\u51FA\u5F02\u8BAE\u7684\u5E94\u7B7E\u7F72\u771F\u5B9E\u59D3\u540D\u5E76\u63D0\u4F9B\u6709\u6548\u8054\u7CFB\u65B9\u5F0F\u3002\u901A\u8FC7\u4EE5\u4E0B\u65B9\u5F0F\u8FDB\u884C\u53CD\u9988\uFF1A \u4E00\u3001\u7535\u5B50\u90AE\u4EF6\uFF1Achen\u2026",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_c522ce51f9c743a9957c2d737ecf6019.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-13_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u6807\u51C6\u521B\u65B0\u53F8\u5173\u4E8E\u5BF9\u7533\u8BF7\u627F\u62C5\u56FD\u9645\u6807\u51C6\u5316\u7EC4\u7EC7\u6280\u672F\u673A\u6784\u79D8\u4E66\u5904\u548C\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u6709\u5173\u60C5\u51B5\u8FDB\u884C\u516C\u793A\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-13_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u6807\u51C6\u521B\u65B0\u53F8\u5173\u4E8E\u5BF9\u7533\u8BF7\u627F\u62C5\u56FD\u9645\u6807\u51C6\u5316\u7EC4\u7EC7\u6280\u672F\u673A\u6784\u79D8\u4E66\u5904\u548C\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u6709\u5173\u60C5\u51B5\u8FDB\u884C\u516C\u793A\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-13_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u6807\u51C6\u521B\u65B0\u53F8\u5173\u4E8E\u5BF9\u7533\u8BF7\u627F\u62C5\u56FD\u9645\u6807\u51C6\u5316\u7EC4\u7EC7\u6280\u672F\u673A\u6784\u79D8\u4E66\u5904\u548C\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u6709\u5173\u60C5\u51B5\u8FDB\u884C\u516C\u793A\u7684\u901A\u77E5/original.html",
        hash: "d8771857532917f984dcbb8442c52d1827f3f4b816aca53f86f5bf4940958b62",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "RES-2026-03e7452d",
        title: "\u5177\u8EAB\u667A\u80FD\u5F00\u59CB\u7B97\u8D26\uFF1A\u5355\u8F6E\u8FED\u4EE310\u4EBF\u5143\uFF0C\u5BA2\u6237\u5230\u5E95\u4E3A\u4EC0\u4E48\u4E70\u5355\uFF1F",
        issuer: "\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280",
        doc_number: "",
        level: "\u7814\u7A76",
        type: "\u65B0\u95FB",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u672C\u4F53"
        ],
        publish_date: "2026-11-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 2,
        summary: "\u201C\u6211\u4EEC\u73B0\u5728\u505A\u4EFF\u771F\u6D4B\u8BD5\uFF0C\u9700\u8981\u4E16\u754C\u505C\u4E0B\u6765\uFF0C\u7B49\u6211\u793A\u8303\u5B8C\u4E86\u518D\u52A8\uFF0C\u8FD9\u5728\u771F\u5B9E\u4E16\u754C\u4E0D\u53EF\u80FD\u3002\u201D \u57282026\u767E\u5EA6\u4E16\u754C\u5927\u4F1A\u4E0A\uFF0C\u4E0A\u6D77\u4EA4\u901A\u5927\u5B66\u526F\u6559\u6388\u3001RhOS.ai\u521B\u59CB\u4EBA\u674E\u6C38\u9732\u7528\u4E00\u4E2A\u6D4B\u8BD5\u7EC6\u8282\uFF0C\u63CF\u8FF0\u4E86\u5F53\u524D\u5927\u6A21\u578B\u8FDB\u5165\u7269\u7406\u4E16\u754C\u65F6\u9762\u4E34\u7684\u5C34\u5C2C\u3002 \u4ED6\u63D0\u5230\uFF0C\u5728\u4EFF\u771F\u8BC4\u6D4B\u4E2D\uFF0C\u5C06GPT-6\u4F5C\u4E3A\u201C\u6162\u7CFB\u7EDF\u201D\u3001\u81EA\u5BB6\u6A21\u578B\u4F5C\u4E3A\u201C\u5FEB\u7CFB\u7EDF\u201D\uFF0C\u53EF\u4EE5\u8F83\u8F7B\u677E\u5730\u8D85\u8D8A\u73B0\u6709\u6A21\u578B\u3002\u4F46\u5982\u679C\u653E\u5230\u771F\u673A\u64CD\u4F5C\u4E0A\uFF0C\u4E00\u4E2A\u7B80\u5355\u7684\u6293\u3001\u62FF\u3001\u653E\u4EFB\u52A1\u53EF\u80FD\u9700\u898115\u81F320\u5206\u949F\u751A\u81F3\u66F4\u4E45\u3002 \u8FC7\u53BB\u4E24\u5E74\uFF0C\u4ECE\u6253\u7F51\u7403\u5230\u53E0\u8863\u670D\u3001\u51B2\u5496\u5561\uFF0C\u673A\u5668\u4EBA\u7684\u80FD\u529B\u2026",
        source_url: "https://www.yicai.com/news/103440074.html",
        source_name: "\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280",
        source_tier: "L3",
        folder: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-13_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_\u5177\u8EAB\u667A\u80FD\u5F00\u59CB\u7B97\u8D26\uFF1A\u5355\u8F6E\u8FED\u4EE310\u4EBF\u5143\uFF0C\u5BA2\u6237\u5230\u5E95\u4E3A\u4EC0\u4E48\u4E70\u5355\uFF1F",
        path: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-13_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_\u5177\u8EAB\u667A\u80FD\u5F00\u59CB\u7B97\u8D26\uFF1A\u5355\u8F6E\u8FED\u4EE310\u4EBF\u5143\uFF0C\u5BA2\u6237\u5230\u5E95\u4E3A\u4EC0\u4E48\u4E70\u5355\uFF1F/content.md",
        original_path: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-13_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_\u5177\u8EAB\u667A\u80FD\u5F00\u59CB\u7B97\u8D26\uFF1A\u5355\u8F6E\u8FED\u4EE310\u4EBF\u5143\uFF0C\u5BA2\u6237\u5230\u5E95\u4E3A\u4EC0\u4E48\u4E70\u5355\uFF1F/original.html",
        hash: "03e7452d94dd97237267a30f06628ca71c3c7b55f554ed0f6f2b8f46bbd7d6c5",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "RES-2026-ad497148",
        title: "\u6CA1\u6709\u9EC4\u4EC1\u52CB\u7684\u82F1\u4F1F\u8FBE\uFF0C\u8FD8\u80FD\u5B88\u4F4F\u82AF\u7247\u9738\u4E3B\u5730\u4F4D\u5417\uFF1F",
        issuer: "\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280",
        doc_number: "",
        level: "\u7814\u7A76",
        type: "\u65B0\u95FB",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u7B97\u529B/\u7AEF\u4FA7"
        ],
        business_line: [
          "\u7AEF\u4FA7",
          "\u6570\u636E"
        ],
        publish_date: "2026-11-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 2,
        summary: "11\u670812\u65E5\uFF0C\u82F1\u4F1F\u8FBE\u8FCE\u6765\u4E34\u65F6CEO\uFF0C\u6B63\u5F0F\u7684CEO\u4EBA\u9009\u5C1A\u672A\u5B9A\u4E0B\u3002\u8FD9\u5BB6\u5168\u7403\u6700\u5927\u7684AI\u82AF\u7247\u516C\u53F8\u7684\u7BA1\u7406\u5C42\u52A8\u8361\uFF0C\u6210\u4E3A\u5F71\u54CD\u8FD1\u671FAI\u82AF\u7247\u9886\u57DF\u8D70\u5411\u7684\u91CD\u8981\u53D8\u91CF\u4E4B\u4E00\u3002 11\u670812\u65E5\u76D8\u4E2D\uFF0C\u82F1\u4F1F\u8FBE\u5E02\u503C\u4E00\u5EA6\u8DCC\u78344\u4E07\u4EBF\u7F8E\u5143\u300211\u67089\u65E5\u81F312\u65E5\uFF0C\u82F1\u4F1F\u8FBE\u80A1\u4EF7\u7D2F\u8BA1\u4E0B\u8DCC10.96%\uFF0C\u5E02\u503C\u84B8\u53D1\u8D854900\u4EBF\u7F8E\u5143\u3002 \u4E0E\u6B64\u540C\u65F6\uFF0C\u7F8E\u80A1\u5176\u4ED6\u4E3B\u8981\u7684AI\u82AF\u7247\u80A1\u5DF2\u4ECE\u524D\u6BB5\u65F6\u95F4\u7F8E\u56FD\u4E2D\u671F\u9009\u4E3E\u8FDB\u5C55\u5F15\u53D1\u7684\u5E02\u573A\u62C5\u5FE7\u4E2D\u8D70\u51FA\uFF0C\u672C\u5468AMD\uFF08AMD.O\uFF09\u548C\u535A\u901A\uFF08AVGO.O\uFF09\u90FD\u8FDE\u6DA8\u56DB\u65E5\u3002\u5B83\u4EEC\u6216\u5B83\u4EEC\u6240\u4EE3\u8868\u7684\u52BF\u529B\u2026",
        source_url: "https://www.yicai.com/news/103439847.html",
        source_name: "\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280",
        source_tier: "L3",
        folder: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-13_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_\u6CA1\u6709\u9EC4\u4EC1\u52CB\u7684\u82F1\u4F1F\u8FBE\uFF0C\u8FD8\u80FD\u5B88\u4F4F\u82AF\u7247\u9738\u4E3B\u5730\u4F4D\u5417\uFF1F",
        path: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-13_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_\u6CA1\u6709\u9EC4\u4EC1\u52CB\u7684\u82F1\u4F1F\u8FBE\uFF0C\u8FD8\u80FD\u5B88\u4F4F\u82AF\u7247\u9738\u4E3B\u5730\u4F4D\u5417\uFF1F/content.md",
        original_path: "05_\u7814\u7A76\u652F\u6301/\u884C\u4E1A/2026-11-13_\u7B2C\u4E00\u8D22\u7ECF\xB7\u79D1\u6280_\u6CA1\u6709\u9EC4\u4EC1\u52CB\u7684\u82F1\u4F1F\u8FBE\uFF0C\u8FD8\u80FD\u5B88\u4F4F\u82AF\u7247\u9738\u4E3B\u5730\u4F4D\u5417\uFF1F/original.html",
        hash: "ad49714821d0404e88596c8bccf7cd06f4efd95c00b61b40821cc9eb3dfac457",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "RPT-2026-W46",
        title: "\u653F\u7B56\u76D1\u6D4B\u5468\u62A5\uFF082026-W46\uFF09",
        issuer: "\u5185\u90E8",
        doc_number: "",
        level: "\u62A5\u544A",
        type: "\u62A5\u544A",
        subtype: "\u5468\u62A5",
        theme: [
          "\u653F\u7B56\u76D1\u6D4B"
        ],
        business_line: [],
        publish_date: "2026-11-12",
        effective_date: "",
        deadline: "",
        status: "\u8349\u7A3F",
        priority: 5,
        summary: "\u672C\u5468\u653F\u7B56\u76D1\u6D4B\u5468\u62A5\u8349\u7A3F\uFF0C\u6C47\u603B 3 \u6761\u91CD\u70B9\u3002",
        source_url: "",
        folder: "06_\u62A5\u544A\u8F93\u51FA/\u5468\u62A5",
        path: "06_\u62A5\u544A\u8F93\u51FA/\u5468\u62A5/2026-W46_\u653F\u7B56\u76D1\u6D4B\u5468\u62A5.md",
        original_path: "",
        hash: "",
        version: "v1",
        first_seen: "2026-11-12",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "MIN-2026-00212eca",
        title: "\u5173\u4E8E\u5BF9\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u7CA4\u6E2F\u6FB3\u5927\u6E7E\u533A\u56FD\u9645\u79D1\u6280\u521B\u65B0\u4E2D\u5FC3\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u7533\u62A5\u6307\u5357\u5F81\u6C42\u610F\u89C1\u7684\u901A\u77E5",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-12",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u8BF7\u767B\u5F55\u7CFB\u7EDF\uFF0C\u5728\u201C\u516C\u5F00\u516C\u793A\u2014\u6307\u5357\u5F81\u6C42\u610F\u89C1\u201D\u83DC\u5355\u680F\u4E2D\u67E5\u770B\u6307\u5357\u5F81\u6C42\u610F\u89C1\u6750\u6599\u3002",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261112/5935.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-12_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u5BF9\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u7CA4\u6E2F\u6FB3\u5927\u6E7E\u533A\u56FD\u9645\u79D1\u6280\u521B\u65B0\u4E2D\u5FC3\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u7533\u62A5\u6307\u5357\u5F81\u6C42\u610F\u89C1\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-12_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u5BF9\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u7CA4\u6E2F\u6FB3\u5927\u6E7E\u533A\u56FD\u9645\u79D1\u6280\u521B\u65B0\u4E2D\u5FC3\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u7533\u62A5\u6307\u5357\u5F81\u6C42\u610F\u89C1\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-12_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u5BF9\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u7CA4\u6E2F\u6FB3\u5927\u6E7E\u533A\u56FD\u9645\u79D1\u6280\u521B\u65B0\u4E2D\u5FC3\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u7533\u62A5\u6307\u5357\u5F81\u6C42\u610F\u89C1\u7684\u901A\u77E5/original.html",
        hash: "00212ecab5093b092e990fc0fda21e82d7b6f5e78eac8d05cdab0b1cd2354517",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-87c74ab7",
        title: "\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u6279\u51C6\u4E00\u6279\u56FD\u9645\u6807\u51C6\u7EC4\u7EC7\u6280\u672F\u673A\u6784\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u548C\u79D8\u4E66\u5904\u627F\u62C5\u5355\u4F4D\u7684\u516C\u544A",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-11-12",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "2026\u5E74\u7B2C29\u53F7 \u56FD\u5BB6\u6807\u51C6\u59D4\u6279\u51C6\u4E2D\u56FD\u6807\u51C6\u5316\u7814\u7A76\u9662\u3001\u673A\u68B0\u5DE5\u4E1A\u4EEA\u5668\u4EEA\u8868\u7EFC\u5408\u6280\u672F\u7ECF\u6D4E\u7814\u7A76\u6240\u7B49\u5355\u4F4D\u5206\u522B\u627F\u62C5\u56FD\u9645\u6807\u51C6\u5316\u7EC4\u7EC7\u521B\u65B0\u7BA1\u7406\u6280\u672F\u59D4\u5458\u4F1A\u4EF7\u503C\u7BA1\u7406\u548C\u4EF7\u503C\u5DE5\u7A0B\u5206\u6280\u672F\u59D4\u5458\u4F1A\u3001\u56FD\u9645\u7535\u5DE5\u59D4\u5458\u4F1A\u5DE5\u4E1A\u8FC7\u7A0B\u6D4B\u91CF\u3001\u63A7\u5236\u548C\u81EA\u52A8\u5316\u6280\u672F\u59D4\u5458\u4F1A\u667A\u80FD\u5236\u9020\u4E0E\u4F01\u4E1A\u5E94\u7528\u5206\u6280\u672F\u59D4\u5458\u4F1A\u7B49\u56FD\u9645\u6807\u51C6\u7EC4\u7EC7\u6280\u672F\u673A\u67848\u4E2A\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u548C4\u4E2A\u79D8\u4E66\u5904\u627F\u62C5\u5355\u4F4D\uFF0C\u73B0\u4E88\u4EE5\u516C\u544A\u3002 \u9644\u4EF6\uFF1A 1. ISO\u3001IEC\u6280\u672F\u673A\u6784\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u540D\u5355 2. ISO\u3001IEC\u6280\u672F\u673A\u6784\u79D8\u4E66\u5904\u627F\u62C5\u5355\u4F4D\u540D\u5355 \u56FD\u5BB6\u6807\u51C6\u59D4\u2026",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_9ea75fdfdd7f48c1ab8444cead2be4b7.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-12_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u6279\u51C6\u4E00\u6279\u56FD\u9645\u6807\u51C6\u7EC4\u7EC7\u6280\u672F\u673A\u6784\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u548C\u79D8\u4E66\u5904\u627F\u62C5\u5355\u4F4D\u7684\u516C\u544A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-12_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u6279\u51C6\u4E00\u6279\u56FD\u9645\u6807\u51C6\u7EC4\u7EC7\u6280\u672F\u673A\u6784\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u548C\u79D8\u4E66\u5904\u627F\u62C5\u5355\u4F4D\u7684\u516C\u544A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-12_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u6279\u51C6\u4E00\u6279\u56FD\u9645\u6807\u51C6\u7EC4\u7EC7\u6280\u672F\u673A\u6784\u56FD\u5185\u6280\u672F\u5BF9\u53E3\u5355\u4F4D\u548C\u79D8\u4E66\u5904\u627F\u62C5\u5355\u4F4D\u7684\u516C\u544A/original.html",
        hash: "87c74ab7bdeeb8498a73150a66b69de3fc0bb61097485509486d0c6a0c0d7669",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-b821ef26",
        title: "\u5173\u4E8E\u201C\u96C4\u5B89\u65B0\u533A\u79D1\u6280\u521B\u65B0\u201D\u4E13\u98792026\u5E74\u50A8\u5907\u9879\u76EE\uFF08\u7B2C\u4E00\u6279\uFF09\u901A\u8FC7\u9884\u8BC4\u5BA1\u7684\u50A8\u5907\u9879\u76EE\u586B\u62A5\u6B63\u5F0F\u7533\u62A5\u4E66\u7684\u901A\u77E5",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-11-11",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u201C\u96C4\u5B89\u65B0\u533A\u79D1\u6280\u521B\u65B0\u4E13\u9879\u201D\uFF08\u4EE5\u4E0B\u7B80\u79F0\u201C\u96C4\u5B89\u4E13\u9879\u201D\uFF09\u603B\u4F53\u90E8\u7F72\u548C\u76F8\u5173\u5DE5\u4F5C\u8981\u6C42\uFF0C\u4E2D\u56FD21\u4E16\u7EAA\u8BAE\u7A0B\u7BA1\u7406\u4E2D\u5FC3\u914D\u5408\u96C4\u5B89\u65B0\u533A\u7BA1\u7406\u59D4\u5458\u4F1A\u5DF2\u5B8C\u6210\u96C4\u5B89\u4E13\u98792026\u5E74\u5EA6\u50A8\u5907\u9879\u76EE\uFF08\u7B2C\u4E00\u6279\uFF09\u9884\u8BC4\u5BA1\u5DE5\u4F5C\uFF0C\u4F9D\u89C4\u786E\u5B9A\u4E86\u8FDB\u5165\u6B63\u5F0F\u7533\u62A5\u73AF\u8282\u7684\u9879\u76EE\u6E05\u5355\u3002\u8BF7\u6536\u5230\u6B63\u5F0F\u7533\u62A5\u901A\u77E5\u7684\u9879\u76EE\uFF0C\u53CA\u65F6\u6309\u8981\u6C42\u586B\u62A5\u9879\u76EE\u6B63\u5F0F\u7533\u62A5\u4E66\uFF08\u542B\u9884\u7B97\u7533\u62A5\uFF09\u3002 \u6B63\u5F0F\u7533\u62A5\u4E66\u586B\u62A5\u5177\u4F53\u8981\u6C42\u5982\u4E0B\uFF1A 1.\u7533\u62A5\u4E66\u6A21\u677F\uFF1A\u6B63\u5F0F\u7533\u62A5\u4E66\u6A21\u677F\u540C\u9884\u7533\u62A5\u4E66\u6A21\u677F\uFF0C\u8BF7\u7ED3\u5408\u9884\u8BC4\u5BA1\u4E13\u5BB6\u610F\u89C1\uFF0C\u6309\u7167\u6A21\u677F\u51C6\u5907\u6750\u6599\u3002 2.\u586B\u62A5\u65B9\u5F0F\uFF1A\u6B63\u5F0F\u7533\u2026",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261111/5934.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-11_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u201C\u96C4\u5B89\u65B0\u533A\u79D1\u6280\u521B\u65B0\u201D\u4E13\u98792026\u5E74\u50A8\u5907\u9879\u76EE\uFF08\u7B2C\u4E00\u6279\uFF09\u901A\u8FC7\u9884\u8BC4\u5BA1\u7684\u50A8\u5907\u9879\u76EE\u586B\u62A5\u6B63\u5F0F\u7533\u62A5\u4E66\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-11_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u201C\u96C4\u5B89\u65B0\u533A\u79D1\u6280\u521B\u65B0\u201D\u4E13\u98792026\u5E74\u50A8\u5907\u9879\u76EE\uFF08\u7B2C\u4E00\u6279\uFF09\u901A\u8FC7\u9884\u8BC4\u5BA1\u7684\u50A8\u5907\u9879\u76EE\u586B\u62A5\u6B63\u5F0F\u7533\u62A5\u4E66\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-11_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u201C\u96C4\u5B89\u65B0\u533A\u79D1\u6280\u521B\u65B0\u201D\u4E13\u98792026\u5E74\u50A8\u5907\u9879\u76EE\uFF08\u7B2C\u4E00\u6279\uFF09\u901A\u8FC7\u9884\u8BC4\u5BA1\u7684\u50A8\u5907\u9879\u76EE\u586B\u62A5\u6B63\u5F0F\u7533\u62A5\u4E66\u7684\u901A\u77E5/original.html",
        hash: "b821ef26687d1e32cdf788403f1331f6f96f485b297d26f4009f8c6c012e84ad",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-17319886",
        title: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u4E0B\u8FBE2026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u6570\u636E"
        ],
        publish_date: "2026-11-11",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u4E0B\u8FBE2026\u5E74\u5EA6 \u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5 \u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6309\u7167\u300A\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u7BA1\u7406\u529E\u6CD5\u300B\u548C\u300A\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u5236\u5B9A\u7BA1\u7406\u5B9E\u65BD\u7EC6\u5219\u300B\u8981\u6C42\uFF0C\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u786E\u5B9A\u4E862026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\uFF08\u4EE5\u4E0B\u7B80\u79F0\u9879\u76EE\u8BA1\u5212\uFF09\uFF0C\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u8BA4\u771F\u7EC4\u7EC7\u843D\u5B9E\u3002\u5177\u4F53\u8981\u6C42\u5982\u4E0B\uFF1A \u4E00\u3001\u6309\u671F\u5B8C\u6210\u6807\u51C6\u5236\u4FEE\u8BA2\u4EFB\u52A1\u3002\u81EA\u9879\u76EE\u8BA1\u5212\u4E0B\u8FBE\u4E4B\u65E5\u8D77\uFF0C\u5236\u5B9A\u9879\u76EE\u5E94\u572824\u4E2A\u6708\u5185\u5B8C\u6210\uFF08\u4EE5\u62A5\u9001\u62A5\u6279\u7A3F\u65F6\u95F4\u4E3A\u51C6\uFF09\u3002 \u4E8C\u3001\u4E3A\u6807\u51C6\u5236\u4FEE\u8BA2\u63D0\u4F9B\u5145\u5206\u4FDD\u969C\u3002\u9879\u76EE\u8D1F\u8D23\u5355\u4F4D\u5C3D\u5FEB\u2026",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/wszx/art/2026/art_e2711ebf2c254d468b656152d40ee93e.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-11_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u4E0B\u8FBE2026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-11_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u4E0B\u8FBE2026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5/content_v3.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-11_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u4E0B\u8FBE2026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5/original_v3.html",
        hash: "17319886e155b0db7e8e8dd2531e9353e22b00d7dcced75fc603bdb373974924",
        version: "v3",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-7dd12cac",
        title: "\u56FD\u5BB6\u81EA\u7136\u79D1\u5B66\u57FA\u91D1\u59D4\u5458\u4F1A\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u91CD\u5927\u9700\u6C42\u5BFC\u5411\u7684\u6570\u5B66\u7406\u8BBA\u53CA\u5E94\u7528\u201D\u7B49\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-11-10",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u79D1\u6280\u5385\uFF08\u59D4\u3001\u5C40\uFF09\uFF0C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u79D1\u6280\u5C40\uFF0C\u56FD\u52A1\u9662\u5404\u6709\u5173\u90E8\u95E8\uFF0C\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u7BA1\u7406\u6682\u884C\u529E\u6CD5\u300B\uFF08\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7\uFF09\u548C\u300A\u56FD\u5BB6\u81EA\u7136\u79D1\u5B66\u57FA\u91D1\u59D4\u5458\u4F1A\u4E3B\u8D23\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u91CD\u70B9\u4E13\u9879\u7BA1\u7406\u5B9E\u65BD\u7EC6\u5219\uFF08\u8BD5\u884C\uFF09\u300B\uFF08\u56FD\u79D1\u91D1\u53D1\u8BA1\u30142025\u30151\u53F7\uFF09\u6709\u5173\u8981\u6C42\uFF0C\u73B0\u5C06\u56FD\u5BB6\u81EA\u7136\u79D1\u5B66\u57FA\u91D1\u59D4\u5458\u4F1A\u4F5C\u4E3A\u4E3B\u8D23\u5355\u4F4D\u7684\u201C\u5341\u4E94\u4E94\u201D\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u91CD\u5927\u9700\u6C42\u5BFC\u5411\u7684\u6570\u5B66\u7406\u8BBA\u53CA\u5E94\u7528\u201D\u201C\u529B\u5B66\u6280\u672F\u79D1\u5B66\u53CA\u5E94\u7528\u201D\u201C\u7269\u6001\u8C03\u63A7\u201D\u201C\u4FC3\u8FDB\u91CD\u5927\u4EA7\u4E1A\u53D8\u9769\u7684\u2026",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261110/5933.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-10_\u79D1\u6280\u90E8_\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u7533\u62A5\u6307\u5357",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-10_\u79D1\u6280\u90E8_\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u7533\u62A5\u6307\u5357/content_v2.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-10_\u79D1\u6280\u90E8_\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u7533\u62A5\u6307\u5357/original_v2.html",
        hash: "5ea93787d35c6bf113266edd7bac971c3ef7088f1d9f6021908de112aa1053cf",
        version: "v2",
        first_seen: "2026-11-10",
        imported_at: "2026-11-12",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-32e930d1",
        title: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u81EA\u613F\u6027\u8BA4\u8BC1\u5408\u540C\u6C47\u7F16\uFF08\u793A\u8303\u6587\u672C\uFF09\u300B\u7684\u901A\u77E5",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-11-10",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1 \u300A\u81EA\u613F\u6027\u8BA4\u8BC1\u5408\u540C\u6C47\u7F16\uFF08\u793A\u8303\u6587\u672C\uFF09\u300B\u7684\u901A\u77E5 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u548C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u5E02\u573A\u76D1\u7BA1\u5C40\uFF08\u5385\u3001\u59D4\uFF09: \u4E3A\u52A0\u5F3A\u8BA4\u8BC1\u6D3B\u52A8\u89C4\u8303\u7EA6\u675F\uFF0C\u51C6\u786E\u754C\u5B9A\u5404\u65B9\u8D23\u4EFB\uFF0C\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5236\u5B9A\u4E86\u300A\u81EA\u613F\u6027\u8BA4\u8BC1\u5408\u540C\u6C47\u7F16\uFF08\u793A\u8303\u6587\u672C\uFF09\u300B\u3002\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u4F9B\u793E\u4F1A\u516C\u4F17\u53C2\u7167\u4F7F\u7528\uFF0C\u8BF7\u79EF\u6781\u505A\u597D\u793A\u8303\u6587\u672C\u7684\u63A8\u884C\u5DE5\u4F5C\u3002 \u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u529E\u516C\u5385 2026\u5E7411\u67082\u65E5 \uFF08\u6B64\u4EF6\u516C\u5F00\u53D1\u5E03\uFF09",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/rzjgs/art/2026/art_e9416cde4ffa46b8b2442a67b301ae98.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-10_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u81EA\u613F\u6027\u8BA4\u8BC1\u5408\u540C\u6C47\u7F16\uFF08\u793A\u8303\u6587\u672C\uFF09\u300B\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-10_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u81EA\u613F\u6027\u8BA4\u8BC1\u5408\u540C\u6C47\u7F16\uFF08\u793A\u8303\u6587\u672C\uFF09\u300B\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-10_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u81EA\u613F\u6027\u8BA4\u8BC1\u5408\u540C\u6C47\u7F16\uFF08\u793A\u8303\u6587\u672C\uFF09\u300B\u7684\u901A\u77E5/original.html",
        hash: "32e930d171324cb99c661ea8ae85e68538aee62e9dae1e379ec5409ced64b548",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-a1142258",
        title: "\u5173\u4E8E\u516C\u793A\u4E0A\u6D77\u5E022026\u5E74\u7B2C\u56DB\u6279\u62DF\u66F4\u540D\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u540D\u5355\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        doc_number: "\u6CAA\u9AD8\u4F01\u8BA4\u529E\u30142026\u301510\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u8D22\u653F\u91D1\u878D",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-10",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u79D1\u6280\u90E8\u3001\u8D22\u653F\u90E8\u3001\u56FD\u5BB6\u7A0E\u52A1\u603B\u5C40\u300A\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u8BA4\u5B9A\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u56FD\u79D1\u53D1\u706B\u30142016\u301532\u53F7\uFF09\u3001\u300A\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u8BA4\u5B9A\u7BA1\u7406\u5DE5\u4F5C\u6307\u5F15\u300B\uFF08\u56FD\u79D1\u53D1\u706B\u30142016\u3015195\u53F7\uFF09\u7684\u6709\u5173\u89C4\u5B9A\uFF0C\u7ECF\u5BA1\u6838\uFF0C\u73B0\u5C06\u4E0A\u6D77\u5E022026\u5E74\u7B2C\u56DB\u6279\u62DF\u66F4\u540D\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u540D\u5355\uFF08\u89C1\u9644\u4EF6\uFF09\u4E88\u4EE5\u516C\u793A\u3002 \u5355\u4F4D\u548C\u4E2A\u4EBA\u5BF9\u5176\u4E2D\u4F01\u4E1A\u6709\u5F02\u8BAE\u7684\uFF0C\u81EA\u516C\u5E03\u4E4B\u65E5\u8D7710\u4E2A\u5DE5\u4F5C\u65E5\u5185\u5411\u4E0A\u6D77\u5E02\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u8BA4\u5B9A\u529E\u516C\u5BA4\u4EE5\u4E66\u9762\u5F62\u5F0F\u63D0\u51FA\u3002\u63D0\u51FA\u5F02\u8BAE\u65F6\u5E94\u5F53\u5BF9\u6709\u5F02\u8BAE\u7684\u4F01\u4E1A\u5B58\u5728\u4E0D\u7B26\u5408\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u8BA4\u5B9A\u6761\u4EF6\u7684\u5177\u4F53\u95EE\u9898\u6709\u6E05\u695A\u7684\u8868\u2026",
        source_url: "https://stcsm.sh.gov.cn/zwgk/tzgs/gsgg/zhgsgg/20261110/ca95ef085b6047e8af5b6fecdc5b9063.html",
        source_name: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-10_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u516C\u793A\u4E0A\u6D77\u5E022026\u5E74\u7B2C\u56DB\u6279\u62DF\u66F4\u540D\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u540D\u5355\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-10_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u516C\u793A\u4E0A\u6D77\u5E022026\u5E74\u7B2C\u56DB\u6279\u62DF\u66F4\u540D\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u540D\u5355\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-10_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u516C\u793A\u4E0A\u6D77\u5E022026\u5E74\u7B2C\u56DB\u6279\u62DF\u66F4\u540D\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u540D\u5355\u7684\u901A\u77E5/original.html",
        hash: "a1142258b324d75cc4dec656accd63b397b3a8618c3f86a3bfa132d6486a1ab0",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-e80ae13a",
        title: "\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A \u4E0A\u6D77\u5E02\u8D22\u653F\u5C40 \u56FD\u5BB6\u7A0E\u52A1\u603B\u5C40\u4E0A\u6D77\u5E02\u7A0E\u52A1\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u4E34\u6E2F\u65B0\u7247\u533A2026\u5E74\u7B2C\u4E8C\u6279\u91CD\u70B9\u4EA7\u4E1A\u4F01\u4E1A\u6240\u5F97\u7A0E\u4F18\u60E0\u8D44\u683C\u8BA4\u5B9A\u4F01\u4E1A\u540D\u5355\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        doc_number: "\u6CAA\u7ECF\u4FE1\u89C4\u30142026\u3015696\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u8D22\u653F\u91D1\u878D",
          "\u7F51\u4FE1"
        ],
        business_line: [],
        publish_date: "2026-11-09",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u8D22\u653F\u90E8\u7A0E\u52A1\u603B\u5C40\u5173\u4E8E\u4E2D\u56FD\uFF08\u4E0A\u6D77\uFF09\u81EA\u8D38\u8BD5\u9A8C\u533A\u4E34\u6E2F\u65B0\u7247\u533A\u91CD\u70B9\u4EA7\u4E1A\u4F01\u4E1A\u6240\u5F97\u7A0E\u653F\u7B56\u7684\u901A\u77E5\u300B\uFF08\u8D22\u7A0E\u30142020\u301538\u53F7\uFF09\u3001\u300A\u5173\u4E8E\u4FEE\u8BA2\u53D1\u5E03\u3008\u4E2D\u56FD\uFF08\u4E0A\u6D77\uFF09\u81EA\u7531\u8D38\u6613\u8BD5\u9A8C\u533A\u4E34\u6E2F\u65B0\u7247\u533A\u91CD\u70B9\u4EA7\u4E1A\u4F01\u4E1A\u6240\u5F97\u7A0E\u4F18\u60E0\u8D44\u683C\u8BA4\u5B9A\u7BA1\u7406\u529E\u6CD5\u3009\u7684\u516C\u544A\u300B(\u6CAA\u8D22\u53D1\u30142024\u301512\u53F7)\u548C\u300A\u5173\u4E8E\u4E2D\u56FD\uFF08\u4E0A\u6D77\uFF09\u81EA\u7531\u8D38\u6613\u8BD5\u9A8C\u533A\u4E34\u6E2F\u65B0\u7247\u533A\u91CD\u70B9\u4EA7\u4E1A\u4F01\u4E1A\u5B9E\u8D28\u6027\u751F\u4EA7\u6216\u7814\u53D1\u6D3B\u52A8\u6709\u5173\u95EE\u9898\u7684\u516C\u544A\u300B\uFF082023\u5E74\u7B2C1\u53F7\uFF09\u6709\u5173\u8981\u6C42\uFF0C\u7ECF\u8D44\u683C\u5BA1\u6838\u3001\u4E13\u5BB6\u8BC4\u5BA1\u3001\u7EFC\u5408\u5BA1\u8BAE\u548C\u516C\u793A\u540E\uFF0C\u8BA4\u5B9A\u82AF\u754C\u5FAE\uFF08\u4E0A\u6D77\uFF09\u79D1\u6280\u6709\u2026",
        source_url: "https://sheitc.sh.gov.cn/cyfz/20261109/0fb5671cbfa2406cbbb020c3c442262c.html",
        source_name: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-09_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A_\u4E0A\u6D77\u5E02\u8D22\u653F\u5C40_\u56FD\u5BB6\u7A0E\u52A1\u603B\u5C40\u4E0A\u6D77\u5E02\u7A0E\u52A1\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u4E34\u6E2F\u65B0\u7247\u533A2026\u5E74\u7B2C\u4E8C\u6279\u91CD\u70B9\u4EA7\u4E1A\u4F01\u4E1A\u6240\u5F97\u7A0E\u4F18\u60E0\u8D44",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-09_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A_\u4E0A\u6D77\u5E02\u8D22\u653F\u5C40_\u56FD\u5BB6\u7A0E\u52A1\u603B\u5C40\u4E0A\u6D77\u5E02\u7A0E\u52A1\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u4E34\u6E2F\u65B0\u7247\u533A2026\u5E74\u7B2C\u4E8C\u6279\u91CD\u70B9\u4EA7\u4E1A\u4F01\u4E1A\u6240\u5F97\u7A0E\u4F18\u60E0\u8D44/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-09_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A_\u4E0A\u6D77\u5E02\u8D22\u653F\u5C40_\u56FD\u5BB6\u7A0E\u52A1\u603B\u5C40\u4E0A\u6D77\u5E02\u7A0E\u52A1\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u4E34\u6E2F\u65B0\u7247\u533A2026\u5E74\u7B2C\u4E8C\u6279\u91CD\u70B9\u4EA7\u4E1A\u4F01\u4E1A\u6240\u5F97\u7A0E\u4F18\u60E0\u8D44/original.html",
        hash: "e80ae13aedbce6e3c38d616d6023816f1700482eb9a1a00168dfab5a889d7d30",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-0408850c",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u5168\u56FD\u5B88\u4FE1\u6FC0\u52B1\u63AA\u65BD\u57FA\u7840\u6E05\u5355(2026\u5E74\u7248)\u300B\u7684\u901A\u77E5(\u53D1\u6539\u8D22\u91D1\u30142026\u30151593\u53F7)",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u7684\u901A\u77E5\u53D1\u6539\u8D22\u91D1\u30142026\u30151593\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u8D22\u653F\u91D1\u878D",
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-11-09",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4 \u4E2D\u56FD\u4EBA\u6C11\u94F6\u884C\u5173\u4E8E\u5370\u53D1 \u300A\u5168\u56FD\u5B88\u4FE1\u6FC0\u52B1\u63AA\u65BD\u57FA\u7840\u6E05\u5355 \uFF082026\u5E74\u7248\uFF09\u300B\u7684\u901A\u77E5 \u53D1\u6539\u8D22\u91D1\u30142026\u30151593\u53F7 \u793E\u4F1A\u4FE1\u7528\u4F53\u7CFB\u5EFA\u8BBE\u90E8\u9645\u8054\u5E2D\u4F1A\u8BAE\u6210\u5458\u5355\u4F4D\uFF0C\u56FD\u5BB6\u516C\u5171\u4FE1\u7528\u548C\u5730\u7406\u7A7A\u95F4\u4FE1\u606F\u4E2D\u5FC3\uFF0C\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u548C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u793E\u4F1A\u4FE1\u7528\u4F53\u7CFB\u5EFA\u8BBE\u7275\u5934\u5355\u4F4D\uFF1A \u6309\u7167\u300A\u4E2D\u5171\u4E2D\u592E\u529E\u516C\u5385\u3001\u56FD\u52A1\u9662\u529E\u516C\u5385\u5173\u4E8E\u5065\u5168\u793E\u4F1A\u4FE1\u7528\u4F53\u7CFB\u7684\u610F\u89C1\u300B\u90E8\u7F72\u8981\u6C42\uFF0C\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u4E2D\u56FD\u4EBA\u6C11\u94F6\u884C\u4F1A\u540C\u4E2D\u592E\u5BA3\u4F20\u90E8\u3001\u4E2D\u592E\u7F51\u4FE1\u529E\u3001\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u3001\u53F8\u6CD5\u90E8\u3001\u4EBA\u529B\u8D44\u6E90\u793E\u4F1A\u4FDD\u969C\u90E8\u3001\u751F\u6001\u73AF\u5883\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/zcfb/tz/202611/t20261109_1408709.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-11-09_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u5168\u56FD\u5B88\u4FE1\u6FC0\u52B1\u63AA\u65BD\u57FA\u7840\u6E05\u5355(2026\u5E74\u7248)\u300B\u7684\u901A\u77E5(\u53D1\u6539\u8D22\u91D1\u30142026\u30151593\u53F7)",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-11-09_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u5168\u56FD\u5B88\u4FE1\u6FC0\u52B1\u63AA\u65BD\u57FA\u7840\u6E05\u5355(2026\u5E74\u7248)\u300B\u7684\u901A\u77E5(\u53D1\u6539\u8D22\u91D1\u30142026\u30151593\u53F7)/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-11-09_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u5168\u56FD\u5B88\u4FE1\u6FC0\u52B1\u63AA\u65BD\u57FA\u7840\u6E05\u5355(2026\u5E74\u7248)\u300B\u7684\u901A\u77E5(\u53D1\u6539\u8D22\u91D1\u30142026\u30151593\u53F7)/original.html",
        hash: "0408850c58fc6100ab3f549641d52e8d646aabbc72e6cb13b9ca702073c71d08",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-d85a4725",
        title: "\u5173\u4E8E\u4E92\u8054\u7F51\u65B0\u6280\u672F\u65B0\u5E94\u7528\u4FE1\u606F\u670D\u52A1\u5907\u6848\u7CFB\u7EDF\u4E0A\u7EBF\u7684\u901A\u544A",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u7F51\u4FE1"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-11-09",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4E3A\u8FDB\u4E00\u6B65\u63D0\u5347\u65B0\u6280\u672F\u65B0\u5E94\u7528\u5907\u6848\u5DE5\u4F5C\u89C4\u8303\u5316\u6C34\u5E73\uFF0C\u4FBF\u6377\u4F01\u4E1A\u3001\u516C\u4F17\u7EBF\u4E0A\u586B\u62A5\u67E5\u8BE2\u65B0\u6280\u672F\u65B0\u5E94\u7528\u5907\u6848\u4FE1\u606F\uFF0C\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u5EFA\u8BBE\u4E86\u201C\u4E92\u8054\u7F51\u65B0\u6280\u672F\u65B0\u5E94\u7528\u4FE1\u606F\u670D\u52A1\u5907\u6848\u7CFB\u7EDF\u201D\uFF0C\u53EF\u4E00\u4F53\u5316\u5F00\u5C55\u751F\u6210\u5F0F\u4EBA\u5DE5\u667A\u80FD\u3001\u7B97\u6CD5\u3001\u6DF1\u5EA6\u5408\u6210\u3001\u533A\u5757\u94FE\u7B49\u65B0\u6280\u672F\u65B0\u5E94\u7528\u5907\u6848\u3002\u7CFB\u7EDF\u4E8E2026\u5E7411\u67089\u65E5\u6B63\u5F0F\u4E0A\u7EBF\u8FD0\u884C\uFF0C\u7F51\u5740\u4E3Ahttps://beian.cac.gov.cn\u3002\u539F\u201C\u4E92\u8054\u7F51\u4FE1\u606F\u670D\u52A1\u7B97\u6CD5\u5907\u6848\u7CFB\u7EDF\u201D\u548C\u201C\u533A\u5757\u94FE\u4FE1\u606F\u670D\u52A1\u5907\u6848\u7BA1\u7406\u7CFB\u7EDF\u201D\u540C\u6B65\u505C\u6B62\u4F7F\u7528\u3002 \u7CFB\u7EDF\u4F7F\u7528\u8FC7\u7A0B\u4E2D\u5982\u6709\u7591\u95EE\uFF0C\u8BF7\u62E8\u6253\u7535\u8BDD0\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/09/c_1795978604463007.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-09_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u5173\u4E8E\u4E92\u8054\u7F51\u65B0\u6280\u672F\u65B0\u5E94\u7528\u4FE1\u606F\u670D\u52A1\u5907\u6848\u7CFB\u7EDF\u4E0A\u7EBF\u7684\u901A\u544A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-09_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u5173\u4E8E\u4E92\u8054\u7F51\u65B0\u6280\u672F\u65B0\u5E94\u7528\u4FE1\u606F\u670D\u52A1\u5907\u6848\u7CFB\u7EDF\u4E0A\u7EBF\u7684\u901A\u544A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-09_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u5173\u4E8E\u4E92\u8054\u7F51\u65B0\u6280\u672F\u65B0\u5E94\u7528\u4FE1\u606F\u670D\u52A1\u5907\u6848\u7CFB\u7EDF\u4E0A\u7EBF\u7684\u901A\u544A/original.html",
        hash: "d85a4725426df8011ac749aa7c91c627515fd7b2e79b1a9c779ed4945252cfcf",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-bf7ce6dd",
        title: "\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5C16\u5200\u201D\u6280\u672F\u653B\u5173\u5DE5\u7A0B\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-06",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u6E56\u5317\u7701\u79D1\u5B66\u6280\u672F\u5385\u300A\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5C16\u5200\u201D\u6280\u672F\u653B\u5173\u5DE5\u7A0B\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5\u300B\u6709\u5173\u8981\u6C42\uFF0C\u4E3A\u505A\u597D\u6B64\u6B21\u9879\u76EE\u7684\u7533\u62A5\u53CA\u63A8\u8350\u5DE5\u4F5C\uFF0C\u7279\u901A\u77E5\u5982\u4E0B\u3002 \u8BF7\u5404\u7533\u62A5\u5355\u4F4D\u6309\u6E56\u5317\u7701\u79D1\u5B66\u6280\u672F\u5385\u7533\u62A5\u901A\u77E5\u8981\u6C42\uFF0C\u901A\u8FC7\u56FD\u5BB6\u79D1\u6280\u7BA1\u7406\u4FE1\u606F\u7CFB\u7EDF\u516C\u5171\u670D\u52A1\u5E73\u53F0\uFF08http://service.most.gov.cn\uFF09\u586B\u5199\u5E76\u63D0\u4EA4\u7F51\u4E0A\u7533\u62A5\u4E66\u3002\u7533\u62A5\u4E66\u4E2D\u6240\u9700\u7684\u9644\u4EF6\u6750\u6599\u5168\u90E8\u4EE5\u7535\u5B50\u626B\u63CF\u4EF6\u4E0A\u4F20\u3002\u7F51\u4E0A\u586B\u62A5\u7684\u7533\u62A5\u4E66\u5C06\u4F5C\u4E3A\u540E\u7EED\u5F62\u5F0F\u5BA1\u67E5\u548C\u9879\u76EE\u8BC4\u5BA1\u5DE5\u4F5C\u7684\u4F9D\u636E\u3002 \u5E02\u79D1\u2026",
        source_url: "https://stcsm.sh.gov.cn/zwgk/kyjhxm/xmsb/20261106/0d3e117df7074a82aca6419db38e1626.html",
        source_name: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-06_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5C16\u5200\u6280\u672F\u653B\u5173\u4E13\u9879\u7533\u62A5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-06_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5C16\u5200\u6280\u672F\u653B\u5173\u4E13\u9879\u7533\u62A5/content_v2.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-06_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5C16\u5200\u6280\u672F\u653B\u5173\u4E13\u9879\u7533\u62A5/original_v2.html",
        hash: "7931f4ca7bdc97985ffce081e491ca43aeb669d43e46183e3fee70b1c8573757",
        version: "v2",
        first_seen: "2026-11-06",
        imported_at: "2026-11-12",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-494ac751",
        title: "\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u529E\u516C\u5385\u5173\u4E8E\u52A0\u5F3A\u667A\u80FD\u4F53\u7EC8\u7AEF\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u7684\u901A\u77E5",
        issuer: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        doc_number: "\u5DE5\u4FE1\u5385\u4FE1\u7BA1\u30142026\u301542\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2026-11-06",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5DE5\u4FE1\u5385\u4FE1\u7BA1\u30142026\u301542\u53F7 \u5404\u76F8\u5173\u5355\u4F4D\uFF1A \u667A\u80FD\u4F53\u7EC8\u7AEF\u662F\u6307\u9884\u7F6E\u5B89\u88C5\u667A\u80FD\u4F53\u7684\u624B\u673A\u3001\u5E73\u677F\u3001\u53EF\u7A7F\u6234\u8BBE\u5907\u7B49\u7535\u4FE1\u7EC8\u7AEF\u8BBE\u5907\u3002\u4E3A\u6DF1\u5165\u8D2F\u5F7B\u515A\u7684\u4E8C\u5341\u5927\u548C\u4E8C\u5341\u5C4A\u5386\u6B21\u5168\u4F1A\u7CBE\u795E\uFF0C\u7EDF\u7B79\u53D1\u5C55\u548C\u5B89\u5168\uFF0C\u4FC3\u8FDB\u667A\u80FD\u4F53\u7EC8\u7AEF\u5065\u5EB7\u6709\u5E8F\u53D1\u5C55\uFF0C\u5207\u5B9E\u7EF4\u62A4\u7528\u6237\u5408\u6CD5\u6743\u76CA\uFF0C\u4F9D\u636E\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u7F51\u7EDC\u5B89\u5168\u6CD5\u300B\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u6570\u636E\u5B89\u5168\u6CD5\u300B\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u4E2A\u4EBA\u4FE1\u606F\u4FDD\u62A4\u6CD5\u300B\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u53CD\u7535\u4FE1\u7F51\u7EDC\u8BC8\u9A97\u6CD5\u300B\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u7535\u4FE1\u6761\u4F8B\u300B\u300A\u7535\u4FE1\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u529E\u6CD5\u300B\u7B49\u76F8\u5173\u6CD5\u5F8B\u6CD5\u89C4\u89C4\u7AE0\uFF0C\u73B0\u5C31\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\u3002\u2026",
        source_url: "https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/art/2026/art_bc3e3e4c3fa84ca2a1c14ff1067ab844.html",
        source_name: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-06_\u5DE5\u4FE1\u90E8_\u667A\u80FD\u4F53\u7EC8\u7AEF\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-06_\u5DE5\u4FE1\u90E8_\u667A\u80FD\u4F53\u7EC8\u7AEF\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u901A\u77E5/content_v2.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-06_\u5DE5\u4FE1\u90E8_\u667A\u80FD\u4F53\u7EC8\u7AEF\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u901A\u77E5/original_v2.html",
        hash: "cb720cc4fc2062112e5abc111488a7f9e6cd491836dd9d8cfb47f3c693c40022",
        version: "v2",
        first_seen: "2026-11-06",
        imported_at: "2026-11-12",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-78bab99a",
        title: "\u300A\u5173\u4E8E\u52A0\u5F3A\u667A\u80FD\u4F53\u7EC8\u7AEF\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u7684\u901A\u77E5\u300B\u653F\u7B56\u89E3\u8BFB",
        issuer: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u89E3\u8BFB",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2026-11-06",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 2,
        summary: "\u8FD1\u65E5\uFF0C\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u5370\u53D1\u300A\u5173\u4E8E\u52A0\u5F3A\u667A\u80FD\u4F53\u7EC8\u7AEF\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u7684\u901A\u77E5\u300B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u300A\u901A\u77E5\u300B\uFF09\uFF0C\u73B0\u5C31\u76F8\u5173\u5185\u5BB9\u89E3\u8BFB\u5982\u4E0B\uFF1A \u4E00\u3001\u300A\u901A\u77E5\u300B\u51FA\u53F0\u80CC\u666F\u548C\u76EE\u7684\u662F\u4EC0\u4E48\uFF1F \u515A\u4E2D\u592E\u3001\u56FD\u52A1\u9662\u9AD8\u5EA6\u91CD\u89C6\u65B0\u4E00\u4EE3\u667A\u80FD\u7EC8\u7AEF\u548C\u667A\u80FD\u4F53\u5DE5\u4F5C\uFF0C\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\u89C4\u5212\u7EB2\u8981\u300B\u660E\u786E\u63D0\u51FA\u8981\u53D1\u5C55\u4EBA\u5DE5\u667A\u80FD\u624B\u673A\u7B49\u65B0\u4E00\u4EE3\u667A\u80FD\u7EC8\u7AEF\u3002\u300A\u901A\u77E5\u300B\u662F\u8D2F\u5F7B\u843D\u5B9E\u515A\u4E2D\u592E\u3001\u56FD\u52A1\u9662\u51B3\u7B56\u90E8\u7F72\u7684\u5B9E\u9645\u884C\u52A8\u548C\u56DE\u5E94\u4EA7\u4E1A\u9700\u6C42\u7684\u91CD\u8981\u4E3E\u63AA\uFF0C\u901A\u8FC7\u5B8C\u5584\u667A\u80FD\u4F53\u7EC8\u7AEF\u76D1\u7BA1\u89C4\u5219\uFF0C\u5F3A\u5316\u667A\u80FD\u4F53\u7EC8\u7AEF\u7BA1\u7406\uFF0C\u4E3A\u667A\u80FD\u4F53\u7EC8\u7AEF\u65B0\u4E1A\u6001\u65B0\u2026",
        source_url: "https://www.miit.gov.cn/zwgk/zcjd/art/2026/art_7ebf90533ca74af78542c70d3adaabb9.html",
        source_name: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u89E3\u8BFB/2026-11-06_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u300A\u5173\u4E8E\u52A0\u5F3A\u667A\u80FD\u4F53\u7EC8\u7AEF\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u7684\u901A\u77E5\u300B\u653F\u7B56\u89E3\u8BFB",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u89E3\u8BFB/2026-11-06_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u300A\u5173\u4E8E\u52A0\u5F3A\u667A\u80FD\u4F53\u7EC8\u7AEF\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u7684\u901A\u77E5\u300B\u653F\u7B56\u89E3\u8BFB/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u89E3\u8BFB/2026-11-06_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u300A\u5173\u4E8E\u52A0\u5F3A\u667A\u80FD\u4F53\u7EC8\u7AEF\u8BBE\u5907\u8FDB\u7F51\u7BA1\u7406\u7684\u901A\u77E5\u300B\u653F\u7B56\u89E3\u8BFB/original.html",
        hash: "78bab99ab48c38c1f7214bf45a17ec2d02209ec8617ee00c352b8b5a7630b812",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-73a817d3",
        title: "\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u8054\u5408\u7814\u53D1\u9879\u76EE\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-05",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u8054\u5408\u7814\u53D1\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5\u300B\u6709\u5173\u8981\u6C42\uFF0C\u4E3A\u505A\u597D\u672C\u6B21\u9879\u76EE\u7684\u7533\u62A5\u53CA\u63A8\u8350\u5DE5\u4F5C\uFF0C\u7279\u901A\u77E5\u5982\u4E0B\uFF1A \u8BF7\u5404\u7533\u62A5\u5355\u4F4D\u6309\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u7684\u7533\u62A5\u901A\u77E5\u8981\u6C42\uFF0C\u901A\u8FC7\u56FD\u5BB6\u79D1\u6280\u7BA1\u7406\u4FE1\u606F\u7CFB\u7EDF\u516C\u5171\u670D\u52A1\u5E73\u53F0\uFF08https://service.most.gov.cn\uFF09\u8FDB\u884C\u7F51\u4E0A\u586B\u62A5\u3002\u9879\u76EE\u4E13\u4E1A\u5316\u7BA1\u7406\u673A\u6784\u5C06\u4EE5\u7F51\u4E0A\u586B\u62A5\u7684\u7533\u62A5\u4E66\u4F5C\u4E3A\u540E\u7EED\u5F62\u5F0F\u5BA1\u67E5\u3001\u9879\u76EE\u8BC4\u5BA1\u7684\u4F9D\u636E\u3002\u7533\u62A5\u6750\u6599\u4E2D\u6240\u9700\u7684\u9644\u2026",
        source_url: "https://stcsm.sh.gov.cn/zwgk/kyjhxm/xmsb/20261105/fccdfb814408488c8b84cf86f2332cd5.html",
        source_name: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-05_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u8054\u5408\u7814\u53D1\u9879\u76EE\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-05_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u8054\u5408\u7814\u53D1\u9879\u76EE\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-05_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u8054\u5408\u7814\u53D1\u9879\u76EE\u7684\u901A\u77E5/original.html",
        hash: "73a817d31bffb8192c14734772d9aaef9d71a0caa0cd8dd5f00b25a584bff0d4",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-929000a6",
        title: "\u4E2D\u56FD\u4E09\u5CE1\u96C6\u56E2\u5173\u4E8E\u53D1\u5E03\u201C\u4E09\u5CE1\u6C34\u8FD0\u65B0\u901A\u9053\u6570\u667A\u589E\u6548\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u8D22\u653F\u91D1\u878D",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-05",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u56FD\u52A1\u9662\u5404\u6709\u5173\u90E8\u95E8\uFF0C\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u79D1\u6280\u5385\uFF08\u59D4\u3001\u5C40\uFF09\uFF0C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u79D1\u6280\u5C40\uFF0C\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u7BA1\u7406\u6682\u884C\u529E\u6CD5\u300B\uFF08\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7\uFF09\u548C\u6709\u5173\u901A\u77E5\u8981\u6C42\uFF0C\u73B0\u53D1\u5E03\u7531\u4E2D\u56FD\u957F\u6C5F\u4E09\u5CE1\u96C6\u56E2\u6709\u9650\u516C\u53F8\u4E3B\u8D23\u7684\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u4E09\u5CE1\u6C34\u8FD0\u65B0\u901A\u9053\u6570\u667A\u589E\u6548\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u7533\u62A5\u6307\u5357\uFF0C\u8BF7\u6839\u636E\u6307\u5357\u8981\u6C42\u7EC4\u7EC7\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u3002\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\u3002 \u4E00\u3001\u7533\u62A5\u6761\u4EF6 \u7533\u62A5\u5355\u4F4D\u5E94\u6839\u636E\u6307\u5357\u65B9\u5411\u7684\u7814\u7A76\u5185\u5BB9\u4EE5\u9879\u76EE\u5F62\u5F0F\u7EC4\u7EC7\u7533\u62A5\uFF0C\u9879\u76EE\u53EF\u4E0B\u8BBE\u8BFE\u2026",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261105/5932.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-05_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u4E2D\u56FD\u4E09\u5CE1\u96C6\u56E2\u5173\u4E8E\u53D1\u5E03\u201C\u4E09\u5CE1\u6C34\u8FD0\u65B0\u901A\u9053\u6570\u667A\u589E\u6548\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-05_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u4E2D\u56FD\u4E09\u5CE1\u96C6\u56E2\u5173\u4E8E\u53D1\u5E03\u201C\u4E09\u5CE1\u6C34\u8FD0\u65B0\u901A\u9053\u6570\u667A\u589E\u6548\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-11-05_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u4E2D\u56FD\u4E09\u5CE1\u96C6\u56E2\u5173\u4E8E\u53D1\u5E03\u201C\u4E09\u5CE1\u6C34\u8FD0\u65B0\u901A\u9053\u6570\u667A\u589E\u6548\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u516C\u5F00\u7ADE\u4E89\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5/original.html",
        hash: "929000a67f1464c9b8c81a9a6277aeac46be9ff9f18f2aaefe6f99c7354f4df1",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-11df2eaa",
        title: "2026\u201C\u76F4\u901A\u4E4C\u9547\u201D\u5168\u7403\u4E92\u8054\u7F51\u5927\u8D5B\u9881\u5956\u5178\u793C\u4E3E\u884C",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u7B97\u529B/\u7AEF\u4FA7",
          "\u7F51\u4FE1"
        ],
        business_line: [
          "\u7AEF\u4FA7",
          "\u573A\u666F"
        ],
        publish_date: "2026-11-05",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "11\u67085\u65E5\u4E0A\u5348\uFF0C2026\u201C\u76F4\u901A\u4E4C\u9547\u201D\u5168\u7403\u4E92\u8054\u7F51\u5927\u8D5B\u9881\u5956\u5178\u793C\u5728\u6D59\u6C5F\u4E4C\u9547\u4E3E\u884C\u3002\u4E2D\u56FD\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u526F\u4E3B\u4EFB\u738B\u4EAC\u6D9B\u51FA\u5E2D\u6D3B\u52A8\u5E76\u81F4\u8F9E\uFF0C\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u79D8\u4E66\u957F\u4EFB\u8D24\u826F\uFF0C\u6D59\u6C5F\u7701\u59D4\u5E38\u59D4\u3001\u5BA3\u4F20\u90E8\u90E8\u957F\u674E\u5CA9\u76CA\u51FA\u5E2D\u6D3B\u52A8\uFF0C\u5E76\u5171\u540C\u4E3A\u83B7\u5956\u9879\u76EE\u4EE3\u8868\u9881\u53D1\u5956\u676F\u548C\u83B7\u5956\u8BC1\u4E66\u3002\u6765\u81EA\u5168\u7403\u7684\u9879\u76EE\u4EE3\u8868\u3001\u8BC4\u59D4\u4E13\u5BB6\u73B0\u573A\u5BF9\u63A5\u4EA4\u6D41\uFF0C\u4E3A\u5168\u7403\u6570\u5B57\u7ECF\u6D4E\u84EC\u52C3\u53D1\u5C55\u8D21\u732E\u529B\u91CF\u3002 \u7F8E\u56FD\u7845\u8C37\u5929\u4F7F\u6295\u8D44\u4EBA\u3001\u5927\u8D5B\u8054\u5E2D\u4E3B\u5E2D\uFF08\u5317\u7F8E\uFF09\u53F2\u8482\u592B \xB7 \u970D\u592B\u66FC\uFF0C\u725B\u6D25\u5927\u5B66\u6559\u6388\u3001\u5FB7\u56FD\u56FD\u5BB6\u79D1\u5B66\u4E0E\u5DE5\u7A0B\u9662\u9662\u58EB\u76AE\u7279\xB7\u8428\u8D6B\u900A\uFF0C\u6B27\u76DF\u9752\u5E74\u5546\u52A1\u59D4\u5458\u4F1A\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/05/c_1795634351930496.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-05_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u201C\u76F4\u901A\u4E4C\u9547\u201D\u5168\u7403\u4E92\u8054\u7F51\u5927\u8D5B\u9881\u5956\u5178\u793C\u4E3E\u884C",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-05_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u201C\u76F4\u901A\u4E4C\u9547\u201D\u5168\u7403\u4E92\u8054\u7F51\u5927\u8D5B\u9881\u5956\u5178\u793C\u4E3E\u884C/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-05_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u201C\u76F4\u901A\u4E4C\u9547\u201D\u5168\u7403\u4E92\u8054\u7F51\u5927\u8D5B\u9881\u5956\u5178\u793C\u4E3E\u884C/original.html",
        hash: "11df2eaacb302475c0f7f97076fa5c425530575311d3525c257872146d54583b",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-f0ec0df7",
        title: "\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u8BA1\u5212\u9879\u76EE\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-04",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5\u300B\u6709\u5173\u8981\u6C42\uFF0C\u4E3A\u505A\u597D\u672C\u6B21\u9879\u76EE\u7684\u7533\u62A5\u53CA\u63A8\u8350\u5DE5\u4F5C\uFF0C\u7279\u901A\u77E5\u5982\u4E0B\uFF1A \u8BF7\u5404\u7533\u62A5\u5355\u4F4D\u6309\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u7684\u7533\u62A5\u901A\u77E5\u8981\u6C42\uFF0C\u901A\u8FC7\u56FD\u5BB6\u79D1\u6280\u7BA1\u7406\u4FE1\u606F\u7CFB\u7EDF\uFF08http://service.most.gov.cn\uFF09\u8FDB\u884C\u7F51\u4E0A\u586B\u62A5\u5E76\u4E00\u6B21\u6027\u63D0\u4EA4\u9879\u76EE\u6B63\u5F0F\u7533\u62A5\u4E66\u3002\u9879\u76EE\u4E13\u4E1A\u5316\u7BA1\u7406\u673A\u6784\u5C06\u4EE5\u7F51\u4E0A\u586B\u62A5\u7684\u7533\u62A5\u4E66\u4F5C\u4E3A\u540E\u7EED\u5F62\u5F0F\u5BA1\u67E5\u3001\u9879\u76EE\u8BC4\u5BA1\u7684\u4F9D\u636E\u3002\u7533\u62A5\u6750\u2026",
        source_url: "https://stcsm.sh.gov.cn/zwgk/kyjhxm/xmsb/20261104/4bd042e1a9624181a1f0d2e97b3b22e3.html",
        source_name: "\u4E0A\u6D77\u5E02\u79D1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-04_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u8BA1\u5212\u9879\u76EE\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-04_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u8BA1\u5212\u9879\u76EE\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-04_\u4E0A\u6D77\u5E02\u79D1\u59D4_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A5\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u8BA1\u5212\u9879\u76EE\u7684\u901A\u77E5/original.html",
        hash: "f0ec0df703c7a8010dad7b76a99fbd0b4661e27b892da334eea6d6d4d320d44a",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-c69bcfe1",
        title: "2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E92\u8054\u7F51\u4F01\u4E1A\u5BB6\u8BBA\u575B\u4E3E\u884C",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-11-04",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "11\u67084\u65E5\uFF0C2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E92\u8054\u7F51\u4F01\u4E1A\u5BB6\u8BBA\u575B\u5728\u6D59\u6C5F\u4E4C\u9547\u4E3E\u884C\uFF0C\u4E3B\u9898\u4E3A\u201C\u628A\u63E1\u65F6\u4EE3\u8109\u640F \u805A\u529B\u9AD8\u8D28\u91CF\u53D1\u5C55\u201D\u3002\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u7406\u4E8B\u957F\u3001\u4E2D\u56FD\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u4E3B\u4EFB\u5E84\u8363\u6587\uFF0C\u6D59\u6C5F\u7701\u4EBA\u6C11\u653F\u5E9C\u526F\u7701\u957F\u5F20\u96C1\u4E91\u51FA\u5E2D\u8BBA\u575B\u5E76\u81F4\u8F9E\uFF0C\u4E2D\u56FD\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u526F\u4E3B\u4EFB\u5F20\u62E5\u519B\u3001\u56FD\u5BB6\u6570\u636E\u96C6\u56E2\u603B\u7ECF\u7406\u9648\u8363\u8F89\u51FA\u5E2D\u8BBA\u575B\u3002 \u5E84\u8363\u6587\u6307\u51FA\uFF0C\u4E2D\u56FD\u59CB\u7EC8\u9AD8\u5EA6\u91CD\u89C6\u4E92\u8054\u7F51\u4F01\u4E1A\u5065\u5EB7\u53D1\u5C55\u3002\u4E60\u8FD1\u5E73\u4E3B\u5E2D\u5F3A\u8C03\uFF0C\u201C\u8981\u5F18\u626C\u4F01\u4E1A\u5BB6\u7CBE\u795E\uFF0C\u6562\u4E8E\u95EF\u3001\u5927\u80C6\u5E72\uFF0C\u4E13\u5FC3\u81F4\u5FD7\u505A\u5F3A\u505A\u4F18\u505A\u5927\u4F01\u4E1A\u201D\u201C\u63A8\u52A8\u5E73\u53F0\u4F01\u4E1A\u548C\u5E73\u53F0\u5185\u7ECF\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/04/c_1795550624583656.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-04_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E92\u8054\u7F51\u4F01\u4E1A\u5BB6\u8BBA\u575B\u4E3E\u884C",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-04_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E92\u8054\u7F51\u4F01\u4E1A\u5BB6\u8BBA\u575B\u4E3E\u884C/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-04_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E92\u8054\u7F51\u4F01\u4E1A\u5BB6\u8BBA\u575B\u4E3E\u884C/original.html",
        hash: "c69bcfe1692f03944066537f5e8d6af683bafb77cdb37c57fd9fcdeede27791f",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-e93f1336",
        title: "\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D12026\u5E74\u7B2C\u4E94\u6279\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5",
        issuer: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        doc_number: "\u5DE5\u4FE1\u5385\u79D1\u51FD\u30142026\u3015520\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6",
          "\u7F51\u4FE1"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-11-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5DE5\u4FE1\u5385\u79D1\u51FD\u30142026\u3015520\u53F7 \u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6309\u7167\u5DE5\u4F5C\u90E8\u7F72\uFF0C\u6211\u90E8\u7F16\u5236\u5B8C\u62102026\u5E74\u7B2C\u4E94\u6279\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\uFF0C\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\u3002 \u8BF7\u6807\u51C6\u8D77\u8349\u5355\u4F4D\u505A\u597D\u6807\u51C6\u5236\u5B9A\u4E0E\u6280\u672F\u521B\u65B0\u3001\u8BD5\u9A8C\u9A8C\u8BC1\u3001\u77E5\u8BC6\u4EA7\u6743\u5904\u7F6E\u3001\u4EA7\u4E1A\u5316\u63A8\u8FDB\u3001\u5E94\u7528\u63A8\u5E7F\u7684\u7EDF\u7B79\u534F\u8C03\u3002\u8BF7\u6709\u5173\u884C\u4E1A\u534F\u4F1A\uFF08\u8054\u5408\u4F1A\uFF09\u3001\u6807\u51C6\u5316\u6280\u672F\u7EC4\u7EC7\u3001\u6807\u51C6\u5316\u4E13\u4E1A\u673A\u6784\u7B49\u5355\u4F4D\u505A\u597D\u6807\u51C6\u7EC4\u7EC7\u8D77\u8349\u3001\u5F81\u6C42\u610F\u89C1\u548C\u6280\u672F\u5BA1\u67E5\u7B49\u5DE5\u4F5C\uFF0C\u628A\u597D\u6280\u672F\u5BA1\u67E5\u5173\u3002\u8BF7\u90E8\u76F8\u5173\u53F8\u5C40\u505A\u597D\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u8FC7\u7A0B\u7BA1\u7406\u5DE5\u4F5C\uFF0C\u786E\u4FDD\u6807\u51C6\u7684\u8D28\u91CF\u548C\u6C34\u5E73\u3002\u8BA1\u5212\u6267\u884C\u8FC7\u7A0B\u4E2D\uFF0C\u5982\u987B\u5BF9\u6807\u51C6\u9879\u76EE\u2026",
        source_url: "https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/art/2026/art_0e076dfcb9854ee2be816c49b053184e.html",
        source_name: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u5DE5\u4FE1\u90E8_2026\u7B2C\u4E94\u6279\u884C\u4E1A\u6807\u51C6\u8BA1\u5212",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u5DE5\u4FE1\u90E8_2026\u7B2C\u4E94\u6279\u884C\u4E1A\u6807\u51C6\u8BA1\u5212/content_v2.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u5DE5\u4FE1\u90E8_2026\u7B2C\u4E94\u6279\u884C\u4E1A\u6807\u51C6\u8BA1\u5212/original_v2.html",
        hash: "2e040e2f1473e14a69b873ab6a05399318078e0898a2a731102537b4761faa3b",
        version: "v2",
        first_seen: "2026-11-03",
        imported_at: "2026-11-12",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-2bcd1ead",
        title: "2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u90E8\u957F\u7EA7\u4F1A\u8BAE\u53EC\u5F00",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B"
        ],
        publish_date: "2026-11-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "11\u67083\u65E5\uFF0C2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u90E8\u957F\u7EA7\u4F1A\u8BAE\u5728\u4E4C\u9547\u53EC\u5F00\uFF0C\u4E3B\u9898\u4E3A\u201C\u5171\u4FC3\u4EBA\u5DE5\u667A\u80FD\u4EE5\u4EBA\u4E3A\u672C\u3001\u5411\u4E0A\u5411\u5584\u53D1\u5C55\u201D\u3002\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u7406\u4E8B\u957F\u3001\u4E2D\u56FD\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u4E3B\u4EFB\u5E84\u8363\u6587\uFF0C\u4EE5\u53CA\u6765\u81EA\u54C8\u8428\u514B\u65AF\u5766\u3001\u8001\u631D\u3001\u5854\u5409\u514B\u65AF\u5766\u3001\u4F0A\u6717\u3001\u4F5B\u5F97\u89D2\u3001\u5357\u975E\u3001\u5C3C\u65E5\u5C14\u3001\u5766\u6851\u5C3C\u4E9A\u3001\u4E4C\u5E72\u8FBE\u3001\u8D5E\u6BD4\u4E9A\u3001\u4E4D\u5F97\u3001\u5C3C\u52A0\u62C9\u74DC\u3001\u6C64\u52A0\u7B49\u8FD120\u4E2A\u56FD\u5BB6\u7684\u90E8\u957F\u7EA7\u5B98\u5458\u51FA\u5E2D\u4F1A\u8BAE\u3002\u4E2D\u56FD\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u526F\u4E3B\u4EFB\u738B\u4EAC\u6D9B\u51FA\u5E2D\u4F1A\u8BAE\u5E76\u4F5C\u603B\u7ED3\u53D1\u8A00\u3002\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u79D8\u4E66\u957F\u4EFB\u8D24\u826F\u4E3B\u6301\u4F1A\u8BAE\u3002 \u738B\u4EAC\u6D9B\u8868\u793A\uFF0C\u5F53\u524D\u65B0\u4E00\u8F6E\u79D1\u6280\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/03/c_1795462293312390.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u90E8\u957F\u7EA7\u4F1A\u8BAE\u53EC\u5F00",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u90E8\u957F\u7EA7\u4F1A\u8BAE\u53EC\u5F00/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u90E8\u957F\u7EA7\u4F1A\u8BAE\u53EC\u5F00/original.html",
        hash: "2bcd1ead658523e9fd76f52ffcd58c4c3c56b41e47defe38bd172ab9ab7b3591",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-c7eef22d",
        title: "2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E3B\u8BBA\u575B\u4E3E\u884C",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6807\u51C6"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-11-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "11\u67083\u65E5\uFF0C2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E3E\u884C\u4E3B\u8BBA\u575B\u3002\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u7406\u4E8B\u957F\u3001\u4E2D\u56FD\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u4E3B\u4EFB\u5E84\u8363\u6587\u51FA\u5E2D\u5E76\u4F5C\u4E3B\u9898\u53D1\u8A00\u3002\u6D59\u6C5F\u7701\u59D4\u526F\u4E66\u8BB0\u3001\u7701\u957F\u5218\u6377\u51FA\u5E2D\u5E76\u53D1\u8A00\u3002\u4E2D\u56FD\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u526F\u4E3B\u4EFB\u738B\u4EAC\u6D9B\u3001\u6768\u5EFA\u6587\u3001\u5F20\u62E5\u519B\u51FA\u5E2D\u4E3B\u8BBA\u575B\u3002\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u79D8\u4E66\u957F\u4EFB\u8D24\u826F\u4E3B\u6301\u4E3B\u8BBA\u575B\u3002 \u5E84\u8363\u6587\u6307\u51FA\uFF0C\u4ECA\u5E747\u6708\uFF0C\u4E60\u8FD1\u5E73\u4E3B\u5E2D\u7CFB\u7EDF\u9610\u8FF0\u5173\u4E8E\u5168\u7403\u4EBA\u5DE5\u667A\u80FD\u53D1\u5C55\u6CBB\u7406\u7684\u4E3B\u5F20\uFF0C\u8FDB\u4E00\u6B65\u4E30\u5BCC\u53D1\u5C55\u4E86\u6784\u5EFA\u7F51\u7EDC\u7A7A\u95F4\u547D\u8FD0\u5171\u540C\u4F53\u7406\u5FF5\u7684\u65F6\u4EE3\u5185\u6DB5\u3002\u674E\u5F3A\u603B\u7406\u5728\u672C\u5C4A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u4E0A\u53D1\u8868\u4E3B\u65E8\u6F14\u8BB2\uFF0C\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/03/c_1795462285582640.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E3B\u8BBA\u575B\u4E3E\u884C",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E3B\u8BBA\u575B\u4E3E\u884C/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u4E3B\u8BBA\u575B\u4E3E\u884C/original.html",
        hash: "c7eef22d77a1677e8394b583bee7b94e070811b9f038fcc1c53693c1a4c28742",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-98886739",
        title: "\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E3E\u884C\u7B2C\u4E00\u5C4A\u7406\u4E8B\u4F1A\u7B2C\u5341\u6B21\u4F1A\u8BAE",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-11-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "11\u67083\u65E5\uFF0C\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u7B2C\u4E00\u5C4A\u7406\u4E8B\u4F1A\u7B2C\u5341\u6B21\u4F1A\u8BAE\u4E8E\u6D59\u6C5F\u4E4C\u9547\u53EC\u5F00\u3002\u4F1A\u8BAE\u7531\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u7406\u4E8B\u957F\u3001\u4E2D\u56FD\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u4E3B\u4EFB\u5E84\u8363\u6587\u4E3B\u6301\u3002 \u4F1A\u8BAE\u5BA1\u8BAE\u901A\u8FC7\u4E86\u300A\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A2026\u5E74\u5EA6\u62A5\u544A\u53CA2027\u5E74\u5DE5\u4F5C\u8BA1\u5212\u300B\u300A\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4F1A\u5458\u7BA1\u7406\u529E\u6CD5\u300B\u300A\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4EE3\u8868\u673A\u6784\u7BA1\u7406\u6682\u884C\u529E\u6CD5\u300B\u300A\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4F1A\u8D39\u7BA1\u7406\u6682\u884C\u529E\u6CD5\u300B\u7B49\u91CD\u8981\u8BAE\u9898\u3002\u540C\u65F6\uFF0C\u4F1A\u8BAE\u8FD8\u901A\u8FC7\u4E86\u5173\u4E8E\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4EBA\u5DE5\u667A\u80FD\u4E13\u4E1A\u59D4\u5458\u4F1A\u9886\u5BFC\u673A\u6784\u589E\u8865\u4EBA\u9009\u5EFA\u8BAE\u53CA\u7535\u5B50\u5546\u52A1\u4E13\u4E1A\u59D4\u5458\u4F1A\u9886\u5BFC\u673A\u6784\u53D8\u66F4\u4EBA\u5458\u7684\u63D0\u6848\u3001\u4E16\u754C\u4E92\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/03/c_1795462285578053.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E3E\u884C\u7B2C\u4E00\u5C4A\u7406\u4E8B\u4F1A\u7B2C\u5341\u6B21\u4F1A\u8BAE",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E3E\u884C\u7B2C\u4E00\u5C4A\u7406\u4E8B\u4F1A\u7B2C\u5341\u6B21\u4F1A\u8BAE/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E3E\u884C\u7B2C\u4E00\u5C4A\u7406\u4E8B\u4F1A\u7B2C\u5341\u6B21\u4F1A\u8BAE/original.html",
        hash: "98886739894d8b69ec258a42132211dfc681794a924a46ea2d973ceb4d4b548f",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-9674bedc",
        title: "\u674E\u5F3A\u57282026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u4E0A\u7684\u4E3B\u65E8\u6F14\u8BB2\uFF08\u5168\u6587\uFF09",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u672C\u4F53"
        ],
        publish_date: "2026-11-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u65B0\u534E\u793E\u676D\u5DDE11\u67083\u65E5\u7535 \u57282026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u4E0A\u7684\u4E3B\u65E8\u6F14\u8BB2 \uFF082026\u5E7411\u67083\u65E5\uFF09 \u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u56FD\u52A1\u9662\u603B\u7406 \u674E\u5F3A \u5C0A\u656C\u7684\u5404\u4F4D\u6765\u5BBE\uFF0C \u5973\u58EB\u4EEC\uFF0C\u5148\u751F\u4EEC\uFF0C\u670B\u53CB\u4EEC\uFF1A \u5F88\u9AD8\u5174\u548C\u5404\u4F4D\u65B0\u8001\u670B\u53CB\u76F8\u805A\u5728\u7F8E\u4E3D\u7684\u6C5F\u5357\u6C34\u4E61\uFF0C\u5171\u540C\u51FA\u5E2D2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u3002\u9996\u5148\uFF0C\u6211\u8C28\u4EE3\u8868\u4E2D\u56FD\u653F\u5E9C\uFF0C\u5BF9\u5404\u4F4D\u5609\u5BBE\u7684\u5230\u6765\u8868\u793A\u8BDA\u631A\u6B22\u8FCE\uFF01\u5BF9\u5927\u5BB6\u957F\u671F\u4EE5\u6765\u7ED9\u4E88\u4E2D\u56FD\u7F51\u4FE1\u4E8B\u4E1A\u53D1\u5C55\u7684\u5173\u5FC3\u652F\u6301\u8868\u793A\u8877\u5FC3\u611F\u8C22\uFF01 \u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u5DF2\u7ECF\u8FDE\u7EED\u4E3E\u529E\u4E8613\u5E74\u3002\u56DE\u60F3\u5341\u591A\u5E74\u524D\uFF0C4G\u521A\u521A\u94FA\u5F00\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/03/c_1795460620813116.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u674E\u5F3A\u57282026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u4E0A\u7684\u4E3B\u65E8\u6F14\u8BB2\uFF08\u5168\u6587\uFF09",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u674E\u5F3A\u57282026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u4E0A\u7684\u4E3B\u65E8\u6F14\u8BB2\uFF08\u5168\u6587\uFF09/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u674E\u5F3A\u57282026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u4E0A\u7684\u4E3B\u65E8\u6F14\u8BB2\uFF08\u5168\u6587\uFF09/original.html",
        hash: "9674bedc1eb9e73cd2d57c5a64082c3217ed5eb708b504e65e9f5e323c7226a8",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-75d4a297",
        title: "\u674E\u5F3A\u51FA\u5E2D2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u5E76\u53D1\u8868\u4E3B\u65E8\u6F14\u8BB2",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u7F51\u4FE1"
        ],
        business_line: [],
        publish_date: "2026-11-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u65B0\u534E\u793E\u676D\u5DDE11\u67083\u65E5\u7535\uFF08\u8BB0\u8005\u4F0D\u5CB3\u3001\u5546\u610F\u76C8\uFF0911\u67083\u65E5\u4E0A\u5348\uFF0C\u56FD\u52A1\u9662\u603B\u7406\u674E\u5F3A\u5728\u6D59\u6C5F\u4E4C\u9547\u51FA\u5E2D2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u5E76\u53D1\u8868\u4E3B\u65E8\u6F14\u8BB2\u3002 \u674E\u5F3A\u8868\u793A\uFF0C\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u5DF2\u8FDE\u7EED\u4E3E\u529E13\u5E74\u3002\u5C3D\u7BA1\u6280\u672F\u53D1\u5C55\u65E5\u65B0\u6708\u5F02\uFF0C\u4EBA\u4EEC\u666E\u904D\u5173\u5FC3\u7684\u4E00\u4E2A\u91CD\u5927\u547D\u9898\u5374\u59CB\u7EC8\u6CA1\u6709\u53D8\uFF0C\u90A3\u5C31\u662F\u5982\u4F55\u8BA9\u4E92\u8054\u7F51\u66F4\u597D\u9020\u798F\u4EBA\u7C7B\u3002\u4E60\u8FD1\u5E73\u4E3B\u5E2D\u57282015\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E0A\u63D0\u51FA\u6784\u5EFA\u7F51\u7EDC\u7A7A\u95F4\u547D\u8FD0\u5171\u540C\u4F53\u7406\u5FF5\uFF0C\u4E3A\u89E3\u51B3\u4E92\u8054\u7F51\u53D1\u5C55\u548C\u6CBB\u7406\u95EE\u9898\u63D0\u4F9B\u4E86\u4E2D\u56FD\u65B9\u6848\u3002\u501F\u6B64\u673A\u4F1A\uFF0C\u6211\u540C\u5927\u5BB6\u5206\u4EAB\u4E09\u70B9\u601D\u8003\u3002 \u7B2C\u4E00\uFF0C\u4E92\u8054\u7F51\u53D1\u5C55\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/03/c_1795460609132642.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u674E\u5F3A\u51FA\u5E2D2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u5E76\u53D1\u8868\u4E3B\u65E8\u6F14\u8BB2",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u674E\u5F3A\u51FA\u5E2D2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u5E76\u53D1\u8868\u4E3B\u65E8\u6F14\u8BB2/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u674E\u5F3A\u51FA\u5E2D2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55\u5F0F\u5E76\u53D1\u8868\u4E3B\u65E8\u6F14\u8BB2/original.html",
        hash: "75d4a29758a8c6cd434337db85b2c341ad1456b795f5562533f661425a388239",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-e7795d43",
        title: "\u5FEB\u8BAF\uFF1A2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u7EFC\u5408"
        ],
        business_line: [],
        publish_date: "2026-11-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4EE5\u201C\u5F00\u6E90\u5F00\u653E \u5171\u5EFA\u5171\u4EAB\u2014\u2014\u643A\u624B\u6784\u5EFA\u7F51\u7EDC\u7A7A\u95F4\u547D\u8FD0\u5171\u540C\u4F53\u201D\u4E3A\u4E3B\u9898\u76842026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\uFF0C11\u67083\u65E5\u5728\u6D59\u6C5F\u7701\u6850\u4E61\u5E02\u4E4C\u9547\u4E3E\u884C\u5F00\u5E55\u5F0F\u3002",
        source_url: "https://www.cac.gov.cn/2026-11/03/c_1795373867230711.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u5FEB\u8BAF\uFF1A2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u5FEB\u8BAF\uFF1A2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_\u5FEB\u8BAF\uFF1A2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u5F00\u5E55/original.html",
        hash: "e7795d43b16b71f985c1336fec97fcec057b4847ea13d759c045f4f082d8ac69",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-4b308a4f",
        title: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u4F9D\u6CD5\u8BBE\u7F6E\u7684\u8BA1\u91CF\u68C0\u5B9A\u673A\u6784\u80FD\u529B\u8BC4\u4EF7\u548C\u786E\u8BA4\u5DE5\u4F5C\u89C4\u8303\u300B\u7684\u901A\u77E5",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-11-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u5370\u53D1\u300A \u4F9D\u6CD5\u8BBE\u7F6E\u7684 \u8BA1\u91CF\u68C0\u5B9A\u673A\u6784\u80FD\u529B\u8BC4\u4EF7\u548C\u786E\u8BA4\u5DE5\u4F5C\u89C4\u8303 \u300B\u7684\u901A\u77E5 \u56FD\u5E02\u76D1\u8BA1\u91CF\u89C4\u3014 2025 \u3015 7 \u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u548C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u5E02\u573A\u76D1\u7BA1\u5C40\uFF08\u5385\u3001\u59D4\uFF09\uFF0C\u4E2D\u56FD\u8BA1\u91CF\u79D1\u5B66\u7814\u7A76\u9662\u3001\u4E2D\u56FD\u6D4B\u8BD5\u6280\u672F\u7814\u7A76\u9662\uFF0C\u5404\u5927\u533A\u56FD\u5BB6\u8BA1\u91CF\u6D4B\u8BD5\u4E2D\u5FC3 \uFF0C\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u73B0\u5C06\u300A\u4F9D\u6CD5\u8BBE\u7F6E\u7684\u8BA1\u91CF\u68C0\u5B9A\u673A\u6784\u80FD\u529B\u8BC4\u4EF7\u548C\u786E\u8BA4\u5DE5\u4F5C\u89C4\u8303\u300B\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\u6293\u597D\u8D2F\u5F7B\u843D\u5B9E\u3002 \u5E02\u573A\u76D1\u7BA1\u603B\u5C40 2025 \u5E74 12 \u6708 31 \u65E5 \uFF08\u6B64\u4EF6\u516C\u5F00\u53D1\u5E03\uFF09 \u4F9D\u6CD5\u8BBE\u7F6E\u7684\u8BA1\u91CF\u68C0\u5B9A\u673A\u6784\u80FD\u2026",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/jls/art/2026/art_8ab1259339e541eb81ef1e68868189e6.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u4F9D\u6CD5\u8BBE\u7F6E\u7684\u8BA1\u91CF\u68C0\u5B9A\u673A\u6784\u80FD\u529B\u8BC4\u4EF7\u548C\u786E\u8BA4\u5DE5\u4F5C\u89C4\u8303\u300B\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u4F9D\u6CD5\u8BBE\u7F6E\u7684\u8BA1\u91CF\u68C0\u5B9A\u673A\u6784\u80FD\u529B\u8BC4\u4EF7\u548C\u786E\u8BA4\u5DE5\u4F5C\u89C4\u8303\u300B\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-03_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u5370\u53D1\u300A\u4F9D\u6CD5\u8BBE\u7F6E\u7684\u8BA1\u91CF\u68C0\u5B9A\u673A\u6784\u80FD\u529B\u8BC4\u4EF7\u548C\u786E\u8BA4\u5DE5\u4F5C\u89C4\u8303\u300B\u7684\u901A\u77E5/original.html",
        hash: "4b308a4f8136698fe579f372791fd03f251d057f89277ec1f540f587c4f81bfd",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-eaab064d",
        title: "\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u7EC4\u7EC72026\u5E74\u4E0A\u6D77\u5E02\u4FC3\u8FDB\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF08\u65F6\u5C1A\u6D88\u8D39\u54C1\u4EA7\u4E1A\uFF09\u9879\u76EE\u7533\u62A5\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        doc_number: "\u6CAA\u7ECF\u4FE1\u6D88\u30142026\u3015686\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6807\u51C6",
          "\u7F51\u4FE1"
        ],
        business_line: [],
        publish_date: "2026-11-02",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u6D88\u8D39\u54C1\u201C\u589E\u54C1\u79CD\u3001\u63D0\u54C1\u8D28\u3001\u521B\u54C1\u724C\u201D\u6218\u7565\uFF0C\u52A0\u5F3A\u4F9B\u9700\u9002\u914D\u4FC3\u8FDB\u6D88\u8D39\uFF0C\u6DF1\u5165\u5B9E\u65BD\u201CAI+\u65F6\u5C1A\u201D\u884C\u52A8\uFF0C\u652F\u6301\u4E0A\u6D77\u65F6\u5C1A\u6D88\u8D39\u54C1\u4EA7\u4E1A\u521B\u65B0\u53D1\u5C55\uFF0C\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5236\u5B9A\u4E86\u300A2026\u5E74\u4E0A\u6D77\u5E02\u4FC3\u8FDB\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF08\u65F6\u5C1A\u6D88\u8D39\u54C1\u4EA7\u4E1A\uFF09\u9879\u76EE\u7533\u62A5\u6307\u5357\u300B\uFF0C\u73B0\u5370\u53D1\u4F60\u5355\u4F4D\u3002 \u8BF7\u6309\u7167\u7533\u62A5\u6307\u5357\u8981\u6C42\uFF0C\u7EC4\u7EC7\u672C\u533A\u57DF\u4F01\u4E1A\u5355\u4F4D\u5F00\u5C55\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u3002 \u9644\u4EF6\uFF1A2026\u5E74\u4E0A\u6D77\u5E02\u4FC3\u8FDB\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF08\u65F6\u5C1A\u6D88\u8D39\u54C1\u4EA7\u4E1A\uFF09\u9879\u76EE\u7533\u62A5\u6307\u5357 \u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A 2026\u5E7411\u67082\u65E5\u2026",
        source_url: "https://sheitc.sh.gov.cn/cyfz/20261102/f26e61f90dd7437aaaf1d3e5a2d27aaa.html",
        source_name: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-02_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u7EC4\u7EC72026\u5E74\u4E0A\u6D77\u5E02\u4FC3\u8FDB\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF08\u65F6\u5C1A\u6D88\u8D39\u54C1\u4EA7\u4E1A\uFF09\u9879\u76EE\u7533\u62A5\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-02_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u7EC4\u7EC72026\u5E74\u4E0A\u6D77\u5E02\u4FC3\u8FDB\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF08\u65F6\u5C1A\u6D88\u8D39\u54C1\u4EA7\u4E1A\uFF09\u9879\u76EE\u7533\u62A5\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-11-02_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u7EC4\u7EC72026\u5E74\u4E0A\u6D77\u5E02\u4FC3\u8FDB\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF08\u65F6\u5C1A\u6D88\u8D39\u54C1\u4EA7\u4E1A\uFF09\u9879\u76EE\u7533\u62A5\u7684\u901A\u77E5/original.html",
        hash: "eaab064dc60b091831259985e925e75b3befa40379d54700713056febd5a9b50",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-e98d2def",
        title: "2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u9886\u5148\u79D1\u6280\u5956\u9881\u5956\u5178\u793C\u4E3E\u884C",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u672C\u4F53"
        ],
        publish_date: "2026-11-02",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "11\u67082\u65E5\u4E0B\u5348\uFF0C2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u9886\u5148\u79D1\u6280\u5956\u9881\u5956\u5178\u793C\u5728\u6D59\u6C5F\u4E4C\u9547\u4E3E\u884C\u3002\u4E2D\u56FD\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u526F\u4E3B\u4EFB\u738B\u4EAC\u6D9B\u3001\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u526F\u7406\u4E8B\u957F\u5F17\u6717\u897F\u65AF\xB7\u9AD8\u9510\u3001\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u79D8\u4E66\u957F\u4EFB\u8D24\u826F\u3001\u6D59\u6C5F\u7701\u4EBA\u5927\u5E38\u59D4\u4F1A\u526F\u4E3B\u4EFB\u5218\u5FFB\u7B49\u51FA\u5E2D\u6D3B\u52A8\uFF0C\u4E3A\u79D1\u6280\u5956\u83B7\u5956\u9879\u76EE\u4EE3\u8868\u53CA\u5353\u8D8A\u7EC4\u7EC7\u5355\u4F4D\u9881\u53D1\u5956\u676F\u4E0E\u7EAA\u5FF5\u8BC1\u4E66\u3002 \u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u9886\u5148\u79D1\u6280\u5956\u8BC4\u5BA1\u59D4\u5458\u4F1A\u4E3B\u5E2D\u3001\u4E2D\u56FD\u5DE5\u7A0B\u9662\u9662\u58EB\u90AC\u8D3A\u94E8\u5728\u9881\u5956\u5178\u793C\u4E0A\u81F4\u8F9E\uFF0C\u5E76\u63ED\u6653\u83B7\u5956\u9879\u76EE\u540D\u5355\u3002\u6765\u81EA\u5168\u7403\u768420\u4E2A\u83B7\u5956\u9879\u76EE\u7CBE\u5F69\u53D1\u5E03\uFF0C\u5C55\u73B0\u4E92\u8054\u7F51\u9886\u57DF\u79D1\u6280\u521B\u65B0\u7684\u6700\u65B0\u6210\u679C\u4E0E\u53D1\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/02/c_1795373873669037.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-02_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u9886\u5148\u79D1\u6280\u5956\u9881\u5956\u5178\u793C\u4E3E\u884C",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-02_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u9886\u5148\u79D1\u6280\u5956\u9881\u5956\u5178\u793C\u4E3E\u884C/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-02_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u9886\u5148\u79D1\u6280\u5956\u9881\u5956\u5178\u793C\u4E3E\u884C/original.html",
        hash: "e98d2deffc52a5495c5c9b571f838bb0ff368f419e9b99def897424baf43beaa",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-3c9cb2b5",
        title: "2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u201C\u4E92\u8054\u7F51\u4E4B\u5149\u201D\u535A\u89C8\u4F1A\u5728\u6D59\u6C5F\u4E4C\u9547\u5F00\u5E55",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u672C\u4F53"
        ],
        publish_date: "2026-11-02",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "11\u67082\u65E5\u4E0A\u5348\uFF0C\u7531\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u548C\u6D59\u6C5F\u7701\u4EBA\u6C11\u653F\u5E9C\u5171\u540C\u4E3B\u529E\u76842026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u201C\u4E92\u8054\u7F51\u4E4B\u5149\u201D\u535A\u89C8\u4F1A\u5728\u4E2D\u56FD\u6D59\u6C5F\u4E4C\u9547\u5F00\u5E55\u3002\u56FD\u5BB6\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u526F\u4E3B\u4EFB\u738B\u4EAC\u6D9B\u3001\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u79D8\u4E66\u957F\u4EFB\u8D24\u826F\u7B49\u51FA\u5E2D\u5F00\u5E55\u5F0F\uFF0C\u6D59\u6C5F\u7701\u4EBA\u6C11\u653F\u5E9C\u526F\u7701\u957F\u4F55\u4E2D\u4F1F\u51FA\u5E2D\u5F00\u5E55\u5F0F\u5E76\u81F4\u8F9E\u3002 \u201C\u4E92\u8054\u7F51\u4E4B\u5149\u201D\u535A\u89C8\u4F1A\u662F\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u4E4C\u9547\u5CF0\u4F1A\u91CD\u8981\u6D3B\u52A8\u677F\u5757\uFF0C\u81EA2014\u5E74\u8D77\u4E0E\u5CF0\u4F1A\u540C\u671F\u4E3E\u529E13\u5E74\uFF0C\u6DF1\u5165\u8D2F\u5F7B\u201C\u643A\u624B\u6784\u5EFA\u7F51\u7EDC\u7A7A\u95F4\u547D\u8FD0\u5171\u540C\u4F53\u201D\u7684\u7406\u5FF5\u4E3B\u5F20\uFF0C\u5168\u666F\u5448\u73B0\u4EBA\u5DE5\u667A\u80FD\u6D6A\u6F6E\u4E0B\u7684\u4E92\u8054\u7F51\u524D\u6CBF\u521B\u65B0\u6280\u672F\u3001\u5B89\u5168\u6CBB\u7406\u5B9E\u2026",
        source_url: "https://www.cac.gov.cn/2026-11/02/c_1795373863477368.htm",
        source_name: "\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-02_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u201C\u4E92\u8054\u7F51\u4E4B\u5149\u201D\u535A\u89C8\u4F1A\u5728\u6D59\u6C5F\u4E4C\u9547\u5F00\u5E55",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-02_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u201C\u4E92\u8054\u7F51\u4E4B\u5149\u201D\u535A\u89C8\u4F1A\u5728\u6D59\u6C5F\u4E4C\u9547\u5F00\u5E55/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-02_\u4E2D\u592E\u7F51\u4FE1\u529E\xB7\u7F51\u4FE1\u8981\u95FB_2026\u5E74\u4E16\u754C\u4E92\u8054\u7F51\u5927\u4F1A\u201C\u4E92\u8054\u7F51\u4E4B\u5149\u201D\u535A\u89C8\u4F1A\u5728\u6D59\u6C5F\u4E4C\u9547\u5F00\u5E55/original.html",
        hash: "3c9cb2b5a2a22d653eaac6acaac82f8ca1329febeb9731919ce203c2de467c36",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-a07dd4d0",
        title: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u77FF\u7528\u9632\u7206\u7535\u6C14\u4E0D\u518D\u5B9E\u65BD\u5F3A\u5236\u6027\u4EA7\u54C1\u8BA4\u8BC1\u7BA1\u7406\u7684\u516C\u544A",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-11-02",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u77FF\u7528\u9632\u7206\u7535\u6C14 \u4E0D\u518D\u5B9E\u65BD\u5F3A\u5236\u6027\u4EA7\u54C1\u8BA4\u8BC1\u7BA1\u7406\u7684\u516C\u544A \u4E3A\u8FDB\u4E00\u6B65\u4F18\u5316\u77FF\u7528\u9632\u7206\u7535\u6C14\u4EA7\u54C1\u76D1\u7BA1\u673A\u5236\uFF0C\u6839\u636E\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u8BA4\u8BC1\u8BA4\u53EF\u6761\u4F8B\u300B\u6709\u5173\u89C4\u5B9A\uFF0C\u81EA\u672C\u516C\u544A\u53D1\u5E03\u4E4B\u65E5\u8D77\uFF0C\u5BF9\u77FF\u7528\u9632\u7206\u7535\u6C14\u4E0D\u518D\u5B9E\u65BD\u5F3A\u5236\u6027\u4EA7\u54C1\u8BA4\u8BC1\u7BA1\u7406\uFF08\u76EE\u5F55\u8BE6\u89C1\u9644\u4EF6\uFF09\uFF0C\u76F8\u5173\u6307\u5B9A\u8BA4\u8BC1\u673A\u6784\u5E94\u5F53\u6CE8\u9500\u5DF2\u51FA\u5177\u7684\u5F3A\u5236\u6027\u4EA7\u54C1\u8BA4\u8BC1\u8BC1\u4E66\u3002 \u7279\u6B64\u516C\u544A\u3002 \u9644\u4EF6\uFF1A\u4E0D\u518D\u5B9E\u65BD\u5F3A\u5236\u6027\u4EA7\u54C1\u8BA4\u8BC1\u7BA1\u7406\u7684\u77FF\u7528\u9632\u7206\u7535\u6C14\u76EE\u5F55 \u5E02\u573A\u76D1\u7BA1\u603B\u5C40 2026\u5E7410\u670815\u65E5 \u9644\u4EF6 \u4E0D\u518D\u5B9E\u65BD\u5F3A\u5236\u6027\u4EA7\u54C1\u8BA4\u8BC1\u7BA1\u7406\u7684 \u77FF\u7528\u9632\u7206\u7535\u6C14\u76EE\u5F55 1 .\u2026",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/rzjgs/art/2026/art_1a57444aefb24de0953dbbd977a79b0a.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-02_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u77FF\u7528\u9632\u7206\u7535\u6C14\u4E0D\u518D\u5B9E\u65BD\u5F3A\u5236\u6027\u4EA7\u54C1\u8BA4\u8BC1\u7BA1\u7406\u7684\u516C\u544A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-02_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u77FF\u7528\u9632\u7206\u7535\u6C14\u4E0D\u518D\u5B9E\u65BD\u5F3A\u5236\u6027\u4EA7\u54C1\u8BA4\u8BC1\u7BA1\u7406\u7684\u516C\u544A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-11-02_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u77FF\u7528\u9632\u7206\u7535\u6C14\u4E0D\u518D\u5B9E\u65BD\u5F3A\u5236\u6027\u4EA7\u54C1\u8BA4\u8BC1\u7BA1\u7406\u7684\u516C\u544A/original.html",
        hash: "a07dd4d04e6e4d8402be38e56644b7a4c753437172370cb23e530327c1fac768",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-63fcaf15",
        title: "2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u7CFB\u5217\u77E5\u8BC6\u4EA7\u6743\u4E13\u4E1A\u9AD8\u7EA7\u804C\u79F0\u8BC4\u5BA1\u59D4\u5458\u4F1A\u8BC4\u5BA1\u901A\u8FC7\u4EBA\u5458\u540D\u5355\u516C\u793A",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u79D1\u6280\u521B\u65B0",
          "\u4EBA\u624D"
        ],
        business_line: [],
        publish_date: "2026-11-02",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u7F16\u53F7 \u5355\u4F4D\u540D\u79F0 \u59D3\u540D \u53D6\u5F97\u7684\u804C\u79F0\u540D\u79F0 1 \u4E0A\u6D77\u9CB2\u6E38\u79D1\u6280\u6709\u9650\u516C\u53F8 \u5218\u4FCA \u9AD8\u7EA7\u77E5\u8BC6\u4EA7\u6743\u5E08 2 \u4E0A\u6D77\u51EF\u8D5B\u751F\u7269\u6280\u672F\u80A1\u4EFD\u6709\u9650\u516C\u53F8 \u5218\u99A8 \u9AD8\u7EA7\u77E5\u8BC6\u4EA7\u6743\u5E08 3 \u4E0A\u6D77\u5FB7\u60A6\u77E5\u8BC6\u4EA7\u6743\u4EE3\u7406\u4E8B\u52A1\u6240\uFF08\u666E\u901A\u5408\u4F19\uFF09 \u5434\u5E86 \u9AD8\u7EA7\u77E5\u8BC6\u4EA7\u6743\u5E08 4 \u4E0A\u6D77\u5965\u5A01\u79D1\u6280\u5F00\u53D1\u6709\u9650\u516C\u53F8 \u5434\u660E\u971E \u9AD8\u7EA7\u77E5\u8BC6\u4EA7\u6743\u5E08 5 \u4E0A\u6D77\u4E13\u5229\u5546\u6807\u4E8B\u52A1\u6240\u6709\u9650\u516C\u53F8 \u5468\u5168 \u9AD8\u7EA7\u77E5\u8BC6\u4EA7\u6743\u5E08 6 \u4E0A\u6D77\u4E13\u5229\u5546\u6807\u4E8B\u52A1\u6240\u6709\u9650\u516C\u53F8 \u55BB\u5B66\u5175 \u9AD8\u7EA7\u77E5\u8BC6\u4EA7\u6743\u5E08 7 \u4E0A\u6D77\u4E13\u5229\u5546\u6807\u4E8B\u52A1\u6240\u6709\u9650\u516C\u53F8 \u5B8B\u9759\u5A34 \u9AD8\u7EA7\u77E5\u8BC6\u4EA7\u6743\u5E08 8 \u4E0A\u6D77\u5143\u597D\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20261105/ae12355fda1645ff9bf567d07cc3f704.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-02_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u7CFB\u5217\u77E5\u8BC6\u4EA7\u6743\u4E13\u4E1A\u9AD8\u7EA7\u804C\u79F0\u8BC4\u5BA1\u59D4\u5458\u4F1A\u8BC4\u5BA1\u901A\u8FC7\u4EBA\u5458\u540D\u5355\u516C\u793A",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-02_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u7CFB\u5217\u77E5\u8BC6\u4EA7\u6743\u4E13\u4E1A\u9AD8\u7EA7\u804C\u79F0\u8BC4\u5BA1\u59D4\u5458\u4F1A\u8BC4\u5BA1\u901A\u8FC7\u4EBA\u5458\u540D\u5355\u516C\u793A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-11-02_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u7CFB\u5217\u77E5\u8BC6\u4EA7\u6743\u4E13\u4E1A\u9AD8\u7EA7\u804C\u79F0\u8BC4\u5BA1\u59D4\u5458\u4F1A\u8BC4\u5BA1\u901A\u8FC7\u4EBA\u5458\u540D\u5355\u516C\u793A/original.html",
        hash: "63fcaf15f509651ebb81cafc06bd2a1abd9f9504a3ba32755948442b092a2d29",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-a7827022",
        title: "\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5F15",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-10-30",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u9879\uFF08\u7B80\u79F0\u201C\u4E13\u9879\u201D\uFF09\u7531\u4EAC\u6D25\u5180\u56FD\u5BB6\u6280\u672F\u521B\u65B0\u4E2D\u5FC3\uFF08\u7B80\u79F0\u201C\u4E2D\u5FC3\u201D\uFF09\u4F5C\u4E3A\u627F\u63A5\u4E13\u9879\u5177\u4F53\u7BA1\u7406\u7684\u673A\u6784\uFF0C\u53D1\u6325\u56FD\u5BB6\u79D1\u6280\u521B\u65B0\u201C\u7279\u79CD\u5175\u201D\u4F5C\u7528\uFF0C\u4F53\u7CFB\u5316\u57F9\u80B2\u98A0\u8986\u6027\u201C\u65B0\u7269\u79CD\u201D\u201C\u65B0\u8DEF\u7EBF\u201D\u201C\u65B0\u4E1A\u6001\u201D\uFF0C\u62A2\u5360\u79D1\u6280\u6218\u7565\u5236\u9AD8\u70B9\uFF0C\u638C\u63E1\u5168\u7403\u79D1\u6280\u7ADE\u4E89\u6218\u7565\u4E3B\u52A8\u3002\u6839\u636E\u672C\u4E13\u9879\u76F8\u5173\u90E8\u7F72\uFF0C\u73B0\u53D1\u5E032026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5F15\u3002 \u4E00\u3001\u603B\u4F53\u76EE\u6807 \u575A\u6301\u9762\u5411\u7ECF\u6D4E\u4E3B\u6218\u573A\u3001\u9762\u5411\u56FD\u5BB6\u91CD\u5927\u9700\u6C42\u3001\u9762\u5411\u4EBA\u6C11\u751F\u547D\u5065\u5EB7\u627E\u65B9\u5411\u3001\u627E\u95EE\u9898\uFF0C\u9762\u5411\u4E16\u754C\u79D1\u6280\u524D\u6CBF\u627E\u65B9\u6CD5\u3001\u627E\u7B54\u6848\uFF0C\u6784\u5EFA\u81EA\u7531\u5F0F\u63A2\u7D22\u4E0E\u6709\u7EC4\u7EC7\u2026",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261030/5927.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5F15",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5F15/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u98A0\u8986\u6027\u6280\u672F\u521B\u65B0\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5F15/original.html",
        hash: "a78270222a7745287a562c30db0b9efec1746d9fac429c9dfb4e84923f44516b",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-3e5e37de",
        title: "\u5173\u4E8E\u53EC\u5F00\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u9AD8\u7AEF\u79D1\u7814\u4EEA\u5668\u7814\u5236\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6307\u5357\u7533\u62A5\u9879\u76EE\u89C6\u9891\u7B54\u8FA9\u8BC4\u5BA1\u4F1A\u7684\u901A\u77E5",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-10-30",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u76F8\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u9AD8\u7AEF\u79D1\u7814\u4EEA\u5668\u7814\u5236\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6307\u5357\u7533\u62A5\u9879\u76EE\u89C6\u9891\u7B54\u8FA9\u8BC4\u5BA1\u5DE5\u4F5C\u5B89\u6392\uFF0C\u5B9A\u4E8E2026\u5E7411\u670810-13\u65E5\u53EC\u5F00\u9879\u76EE\u89C6\u9891\u7B54\u8FA9\u8BC4\u5BA1\u4F1A\uFF0C\u73B0\u5C06\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\u3002 \u4E00\u3001\u8BC4\u5BA1\u5DE5\u4F5C\u5B89\u6392 1.\u6839\u636E2026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6307\u5357\u65B9\u5411\u8BBE\u7ACB\u9879\u76EE\u8BC4\u5BA1\u5206\u7EC4\uFF0C\u9080\u8BF7\u540C\u884C\u4E13\u5BB6\u5BF9\u7533\u62A5\u9879\u76EE\u8FDB\u884C\u8BC4\u5BA1\u3002 2.\u672C\u6B21\u7B54\u8FA9\u8BC4\u5BA1\u8FC7\u7A0B\u4E2D\uFF0C\u8BC4\u5BA1\u4E13\u5BB6\u5C06\u7ED3\u5408\u9879\u76EE\u7533\u62A5\u5355\u4F4D\u63D0\u4EA4\u7684\u7533\u62A5\u4E66\u3001\u7B54\u8FA9PPT\u7B49\u6750\u6599\u53CA\u7B54\u8FA9\u60C5\u51B5\uFF0C\u5C31\u9879\u76EE\u7814\u7A76\u5185\u5BB9\u3001\u76EE\u6807\u8BBE\u7F6E\u3001\u6280\u672F\u8DEF\u7EBF\u3001\u4EFB\u52A1\u5B89\u2026",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261030/5929.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u53EC\u5F00\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u9AD8\u7AEF\u79D1\u7814\u4EEA\u5668\u7814\u5236\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6307\u5357\u7533\u62A5\u9879\u76EE\u89C6\u9891\u7B54\u8FA9\u8BC4\u5BA1\u4F1A\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u53EC\u5F00\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u9AD8\u7AEF\u79D1\u7814\u4EEA\u5668\u7814\u5236\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6307\u5357\u7533\u62A5\u9879\u76EE\u89C6\u9891\u7B54\u8FA9\u8BC4\u5BA1\u4F1A\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u53EC\u5F00\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u9AD8\u7AEF\u79D1\u7814\u4EEA\u5668\u7814\u5236\u201D\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6307\u5357\u7533\u62A5\u9879\u76EE\u89C6\u9891\u7B54\u8FA9\u8BC4\u5BA1\u4F1A\u7684\u901A\u77E5/original.html",
        hash: "3e5e37de2c7838c69c3cad430024359b48e1f42b5151a74a06b79b80fb108830",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-0e2172e4",
        title: "\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5C16\u5200\u201D\u6280\u672F\u653B\u5173\u5DE5\u7A0B\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u7B97\u529B/\u7AEF\u4FA7",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u7AEF\u4FA7",
          "\u573A\u666F"
        ],
        publish_date: "2026-10-30",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u3001\u8BA1\u5212\u5355\u5217\u5E02\u53CA\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u79D1\u6280\u4E3B\u7BA1\u90E8\u95E8\uFF0C\u56FD\u52A1\u9662\u5404\u6709\u5173\u90E8\u95E8\u79D1\u6280\u4E3B\u7BA1\u53F8\u5C40\uFF0C\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u6DF1\u5165\u8D2F\u5F7B\u843D\u5B9E\u4E2D\u5171\u4E2D\u592E\u529E\u516C\u5385\u3001\u56FD\u52A1\u9662\u529E\u516C\u5385\u5370\u53D1\u7684\u300A\u5173\u4E8E\u63A8\u52A8\u79D1\u6280\u521B\u65B0\u548C\u4EA7\u4E1A\u521B\u65B0\u6DF1\u5EA6\u878D\u5408\u7684\u610F\u89C1\u300B\uFF0C\u6839\u636E\u300A\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u7BA1\u7406\u6682\u884C\u529E\u6CD5\u300B\u3001\u300A\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\u300B\u3001\u300A\u6E56\u5317\u7701\u201C\u5C16\u5200\u201D\u6280\u672F\u653B\u5173\u5DE5\u7A0B\u9879\u76EE\u7BA1\u7406\u529E\u6CD5\u300B\u7B49\u6587\u4EF6\u8981\u6C42\uFF0C\u73B0\u5C06\u6E56\u5317\u7701\u4EBA\u6C11\u653F\u5E9C\u4E3B\u8D23\u7684\u201C\u5341\u4E94\u4E94\u201D\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5C16\u5200\u201D\u6280\u672F\u653B\u5173\u5DE5\u7A0B\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5357\u4E88\u4EE5\u516C\u5E03\uFF0C\u2026",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261030/5928.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5C16\u5200\u201D\u6280\u672F\u653B\u5173\u5DE5\u7A0B\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5C16\u5200\u201D\u6280\u672F\u653B\u5173\u5DE5\u7A0B\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u5C16\u5200\u201D\u6280\u672F\u653B\u5173\u5DE5\u7A0B\u91CD\u70B9\u4E13\u98792026\u5E74\u5EA6\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5/original.html",
        hash: "0e2172e41632bee95af853a89ebae3090ed8573f6b661a7a30ce4ddad886d6d8",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-a8fe4fc4",
        title: "\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u8054\u5408\u7814\u53D1\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-10-30",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u79D1\u6280\u5385\uFF08\u59D4\u3001\u5C40\uFF09\uFF0C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u79D1\u6280\u5C40\uFF0C\u56FD\u52A1\u9662\u5404\u6709\u5173\u90E8\u95E8\u79D1\u6280\u4E3B\u7BA1\u53F8\u5C40\uFF0C\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u7BA1\u7406\u6682\u884C\u529E\u6CD5\u300B\uFF08\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7\uFF09\u76F8\u5173\u8981\u6C42\uFF0C\u73B0\u53D1\u5E03\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u9879\u76EE\u7533\u62A5\u6307\u5357\u3002\u8BF7\u6839\u636E\u6307\u5357\u8981\u6C42\u7EC4\u7EC7\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u3002\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\u3002 \u4E00\u3001\u9879\u76EE\u7EC4\u7EC7\u7533\u62A5\u5DE5\u4F5C\u6D41\u7A0B 1. \u7533\u62A5\u5355\u4F4D\u6839\u636E\u6307\u5357\u652F\u6301\u65B9\u5411\u7684\u7814\u7A76\u5185\u5BB9\u4EE5\u9879\u76EE\u5F62\u5F0F\u7EC4\u7EC7\u7533\u62A5\u3002\u9879\u76EE\u5E94\u6574\u4F53\u7533\u62A5\uFF0C\u987B\u8986\u76D6\u76F8\u5E94\u6307\u5357\u65B9\u5411\u7684\u2026",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261030/5920.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u8054\u5408\u7814\u53D1\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u8054\u5408\u7814\u53D1\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u8054\u5408\u7814\u53D1\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A/original.html",
        hash: "a8fe4fc4b0381a654d7bef3fe4159eee69874f40dfa4fdd9f05f4fb59f56f5a1",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-28f99fd6",
        title: "\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A\u77E5",
        issuer: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        doc_number: "\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u8D22\u653F\u91D1\u878D",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-10-30",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u79D1\u6280\u5385\uFF08\u59D4\u3001\u5C40\uFF09\uFF0C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u79D1\u6280\u5C40\uFF0C\u56FD\u52A1\u9662\u5404\u6709\u5173\u90E8\u95E8\u79D1\u6280\u4E3B\u7BA1\u53F8\u5C40\uFF0C\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u7BA1\u7406\u6682\u884C\u529E\u6CD5\u300B\uFF08\u56FD\u79D1\u53D1\u8D44\u30142024\u301528\u53F7\uFF09\u76F8\u5173\u8981\u6C42\uFF0C\u73B0\u53D1\u5E03\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u9879\u76EE\u7533\u62A5\u6307\u5357\u3002\u8BF7\u6839\u636E\u6307\u5357\u8981\u6C42\u7EC4\u7EC7\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u3002\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\u3002 \u4E00\u3001\u9879\u76EE\u7EC4\u7EC7\u7533\u62A5\u5DE5\u4F5C\u6D41\u7A0B 1. \u7533\u62A5\u5355\u4F4D\u6839\u636E\u6307\u5357\u652F\u6301\u65B9\u5411\u7684\u7814\u7A76\u5185\u5BB9\u4EE5\u9879\u76EE\u5F62\u5F0F\u7EC4\u7EC7\u7533\u62A5\u3002\u9F13\u52B1\u6709\u80FD\u529B\u7684\u5973\u6027\u79D1\u7814\u4EBA\u5458\u7533\u62A5\u2026",
        source_url: "https://service.most.gov.cn/kjjh_tztg_all/20261030/5921.html",
        source_name: "\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-30_\u79D1\u6280\u90E8\xB7\u91CD\u70B9\u7814\u53D1\u7533\u62A5_\u79D1\u6280\u90E8\u56FD\u9645\u5408\u4F5C\u53F8\u5173\u4E8E\u53D1\u5E03\u56FD\u5BB6\u91CD\u70B9\u7814\u53D1\u8BA1\u5212\u201C\u653F\u5E9C\u95F4\u56FD\u9645\u79D1\u6280\u521B\u65B0\u5408\u4F5C\u201D\u91CD\u70B9\u4E13\u98792027\u5E74\u5EA6\u7B2C\u4E00\u6279\u4EBA\u5458\u4EA4\u6D41\u9879\u76EE\u7533\u62A5\u6307\u5357\u7684\u901A/original.html",
        hash: "28f99fd6605a900263b443f905ae2e93989f1cc9fc1b7804ca840ef09fdaa330",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-c75e23b5",
        title: "\u5173\u4E8E\u52A0\u5F3A\u6D88\u8D39\u57FA\u7840\u8BBE\u65BD\u5EFA\u8BBE \u4FC3\u8FDB\u6D88\u8D39\u6295\u8D44\u826F\u6027\u4E92\u52A8\u7684\u6307\u5BFC\u610F\u89C1(\u53D1\u6539\u5C31\u4E1A\u30142026\u30151508\u53F7)",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u6027\u4E92\u52A8\u7684\u6307\u5BFC\u610F\u89C1\u53D1\u6539\u5C31\u4E1A\u30142026\u30151508\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u7B97\u529B/\u7AEF\u4FA7"
        ],
        business_line: [
          "\u7AEF\u4FA7",
          "\u6570\u636E"
        ],
        publish_date: "2026-10-30",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u7B49\u90E8\u95E8\u5173\u4E8E \u52A0\u5F3A\u6D88\u8D39\u57FA\u7840\u8BBE\u65BD\u5EFA\u8BBE \u4FC3\u8FDB\u6D88\u8D39\u6295\u8D44 \u826F\u6027\u4E92\u52A8\u7684\u6307\u5BFC\u610F\u89C1 \u53D1\u6539\u5C31\u4E1A\u30142026\u30151508\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u53D1\u5C55\u6539\u9769\u59D4\u3001\u4EA4\u901A\u8FD0\u8F93\u5385\uFF08\u5C40\u3001\u59D4\uFF09\u3001\u5546\u52A1\u4E3B\u7BA1\u90E8\u95E8\u3001\u6587\u5316\u548C\u65C5\u6E38\u5385\uFF08\u5C40\uFF09\u3001\u5E02\u573A\u76D1\u7BA1\u5C40\uFF08\u5385\u3001\u59D4\uFF09\uFF1A \u4E3A\u6DF1\u5165\u5B9E\u65BD\u63D0\u632F\u6D88\u8D39\u4E13\u9879\u884C\u52A8\uFF0C\u6301\u7EED\u6269\u5927\u5185\u9700\uFF0C\u589E\u52A0\u6709\u6548\u6295\u8D44\uFF0C\u6FC0\u53D1\u6D88\u8D39\u6D3B\u529B\uFF0C\u4FC3\u8FDB\u6D88\u8D39\u548C\u6295\u8D44\u826F\u6027\u4E92\u52A8\uFF0C\u73B0\u5C31\u52A0\u5F3A\u6D88\u8D39\u57FA\u7840\u8BBE\u65BD\u5EFA\u8BBE\uFF0C\u63D0\u51FA\u4EE5\u4E0B\u610F\u89C1\u3002 \u4E00\u3001\u603B\u4F53\u8981\u6C42 \u575A\u6301\u4EE5\u4E60\u8FD1\u5E73\u65B0\u65F6\u4EE3\u4E2D\u56FD\u7279\u8272\u793E\u4F1A\u4E3B\u4E49\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/zcfb/tz/202610/t20261030_1408459.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-10-30_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u52A0\u5F3A\u6D88\u8D39\u57FA\u7840\u8BBE\u65BD\u5EFA\u8BBE_\u4FC3\u8FDB\u6D88\u8D39\u6295\u8D44\u826F\u6027\u4E92\u52A8\u7684\u6307\u5BFC\u610F\u89C1(\u53D1\u6539\u5C31\u4E1A\u30142026\u30151508\u53F7)",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-10-30_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u52A0\u5F3A\u6D88\u8D39\u57FA\u7840\u8BBE\u65BD\u5EFA\u8BBE_\u4FC3\u8FDB\u6D88\u8D39\u6295\u8D44\u826F\u6027\u4E92\u52A8\u7684\u6307\u5BFC\u610F\u89C1(\u53D1\u6539\u5C31\u4E1A\u30142026\u30151508\u53F7)/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-10-30_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u52A0\u5F3A\u6D88\u8D39\u57FA\u7840\u8BBE\u65BD\u5EFA\u8BBE_\u4FC3\u8FDB\u6D88\u8D39\u6295\u8D44\u826F\u6027\u4E92\u52A8\u7684\u6307\u5BFC\u610F\u89C1(\u53D1\u6539\u5C31\u4E1A\u30142026\u30151508\u53F7)/original.html",
        hash: "c75e23b52ee11abe9d77736b9e8652b492e88cccd6a11f6d48d9aad92a2f7737",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-c10fdb48",
        title: "\u53D7\u6743\u53D1\u5E03\u4E28\u4E2D\u56FD\u5171\u4EA7\u515A\u7B2C\u4E8C\u5341\u5C4A\u4E2D\u592E\u59D4\u5458\u4F1A\u7B2C\u4E94\u6B21\u5168\u4F53\u4F1A\u8BAE\u516C\u62A5",
        issuer: "\u65B0\u534E\u793E",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5168\u4F1A\u516C\u62A5",
        theme: [
          "\u89C4\u5212",
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-10-29",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4E2D\u56FD\u5171\u4EA7\u515A\u7B2C\u4E8C\u5341\u5C4A\u4E2D\u592E\u59D4\u5458\u4F1A\u7B2C\u4E94\u6B21\u5168\u4F53\u4F1A\u8BAE\uFF0C\u4E8E2026\u5E7410\u670826\u65E5\u81F329\u65E5\u5728\u5317\u4EAC\u4E3E\u884C\u3002",
        source_url: "https://www.news.cn/20261029/6125db5226474ca3b3093db787141161/c.html",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-10-29_\u515A\u4E2D\u592E_\u4E8C\u5341\u5C4A\u4E94\u4E2D\u5168\u4F1A\u516C\u62A5",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-10-29_\u515A\u4E2D\u592E_\u4E8C\u5341\u5C4A\u4E94\u4E2D\u5168\u4F1A\u516C\u62A5/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-10-29_\u515A\u4E2D\u592E_\u4E8C\u5341\u5C4A\u4E94\u4E2D\u5168\u4F1A\u516C\u62A5/original.html",
        hash: "c10fdb487cd8720c4e0951f4e592ac835a984c9e0eaf9595d54844a3406f3101",
        version: "v1",
        first_seen: "2026-10-29",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "MIN-2026-34283b44",
        title: "\u5173\u4E8E\u5F81\u6C42\u300A\u954D\u94C1\u5206\u6790\u65B9\u6CD5 \u7B2C5\u90E8\u5206\uFF1A\u7845\u542B\u91CF\u7684\u6D4B\u5B9A \u9AD8\u6C2F\u9178\u8131\u6C34\u91CD\u91CF\u6CD5\u300B\u7B49108\u9879\u62DF\u7ACB\u9879\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-10-28",
        effective_date: "",
        deadline: "2026-11-22",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u7ECF\u7814\u7A76\uFF0C\u73B0\u5BF9\u300A\u954D\u94C1\u5206\u6790\u65B9\u6CD5 \u7B2C5\u90E8\u5206\uFF1A\u7845\u542B\u91CF\u7684\u6D4B\u5B9A \u9AD8\u6C2F\u9178\u8131\u6C34\u91CD\u91CF\u6CD5\u300B\u7B49108\u9879\u62DF\u7ACB\u9879\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u516C\u5F00\u5F81\u6C42\u610F\u89C1\uFF0C\u5F81\u6C42\u610F\u89C1\u622A\u6B62\u65F6\u95F4\u4E3A2026\u5E7411\u670822\u65E5\u3002\u8BF7\u767B\u5F55\u6807\u51C6\u6280\u672F\u53F8\u7F51\u7AD9\u5F81\u6C42\u610F\u89C1\u516C\u793A\u7F51\u9875http://std.samr.gov.cn/gb/gbSuggestionPlan?bId=10003639\uFF0C\u67E5\u8BE2\u9879\u76EE\u4FE1\u606F\u548C\u53CD\u9988\u610F\u89C1\u5EFA\u8BAE\u3002 2026\u5E7410\u670823\u65E5",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_e33c0270a4a84f31bfd020d6d35da2a5.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-28_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u954D\u94C1\u5206\u6790\u65B9\u6CD5_\u7B2C5\u90E8\u5206\uFF1A\u7845\u542B\u91CF\u7684\u6D4B\u5B9A_\u9AD8\u6C2F\u9178\u8131\u6C34\u91CD\u91CF\u6CD5\u300B\u7B49108\u9879\u62DF\u7ACB\u9879\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-28_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u954D\u94C1\u5206\u6790\u65B9\u6CD5_\u7B2C5\u90E8\u5206\uFF1A\u7845\u542B\u91CF\u7684\u6D4B\u5B9A_\u9AD8\u6C2F\u9178\u8131\u6C34\u91CD\u91CF\u6CD5\u300B\u7B49108\u9879\u62DF\u7ACB\u9879\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-28_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u954D\u94C1\u5206\u6790\u65B9\u6CD5_\u7B2C5\u90E8\u5206\uFF1A\u7845\u542B\u91CF\u7684\u6D4B\u5B9A_\u9AD8\u6C2F\u9178\u8131\u6C34\u91CD\u91CF\u6CD5\u300B\u7B49108\u9879\u62DF\u7ACB\u9879\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5/original.html",
        hash: "34283b4494f5907178864d15b2ca566ef5639d7b3fa019f72998cc1d062a010f",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-d5b5bc02",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u547D\u540D2026\u5E74\u4E0A\u6D77\u5E02\u65B0\u578B\u6807\u51C6\u5316\u6280\u672F\u7EC4\u7EC7\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u7B97\u529B/\u7AEF\u4FA7"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2026-10-28",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u4E0A\u6D77\u5E02\u65B0\u578B\u6807\u51C6\u5316\u6280\u672F\u7EC4\u7EC7\u7BA1\u7406\u529E\u6CD5\u300B\u8981\u6C42\uFF0C\u7ECF\u627F\u62C5\u5355\u4F4D\u81EA\u4E3B\u7533\u62A5\u3001\u63A8\u8350\u5355\u4F4D\u63A8\u8350\u548C\u4E13\u5BB6\u96C6\u4E2D\u8BC4\u5BA1\uFF0C\u9074\u9009\u786E\u5B9A\u4E862026\u5E74\u4E0A\u6D77\u5E02\u65B0\u578B\u6807\u51C6\u5316\u6280\u672F\u7EC4\u7EC73\u4E2A\uFF08\u540D\u5355\u8BE6\u89C1\u9644\u4EF6\uFF09\uFF0C\u73B0\u4E88\u4EE5\u547D\u540D\u53D1\u5E03\u3002 \u5404\u627F\u62C5\u5355\u4F4D\u8981\u52A0\u5F3A\u7EC4\u7EC7\u9886\u5BFC\uFF0C\u79D1\u5B66\u5236\u5B9A\u65B0\u578B\u6807\u51C6\u5316\u6280\u672F\u7EC4\u7EC7\u5EFA\u8BBE\u65B9\u6848\uFF0C\u5145\u5206\u8C03\u52A8\u548C\u51DD\u805A\u5404\u65B9\u529B\u91CF\uFF0C\u52A0\u5F3A\u9AD8\u8D28\u91CF\u6807\u51C6\u4F9B\u7ED9\uFF0C\u5168\u9762\u63D0\u5347\u5BF9\u4EA7\u4E1A\u53D1\u5C55\u7684\u652F\u6491\u548C\u5F15\u9886\u4F5C\u7528\u3002 \u7279\u6B64\u901A\u77E5\u3002 \u9644\u4EF6\uFF1A2026\u5E74\u4E0A\u6D77\u5E02\u65B0\u578B\u6807\u51C6\u5316\u6280\u672F\u7EC4\u7EC7\u540D\u5355 \u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 2026\u5E7410\u670821\u65E5\u2026",
        source_url: "https://scjgj.sh.gov.cn/912/20261028/2c984ad6a1202ab601a1818811f35327.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-28_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u547D\u540D2026\u5E74\u4E0A\u6D77\u5E02\u65B0\u578B\u6807\u51C6\u5316\u6280\u672F\u7EC4\u7EC7\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-28_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u547D\u540D2026\u5E74\u4E0A\u6D77\u5E02\u65B0\u578B\u6807\u51C6\u5316\u6280\u672F\u7EC4\u7EC7\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-28_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u547D\u540D2026\u5E74\u4E0A\u6D77\u5E02\u65B0\u578B\u6807\u51C6\u5316\u6280\u672F\u7EC4\u7EC7\u7684\u901A\u77E5/original.html",
        hash: "d5b5bc02a85594e808875c4c348dbd9eefca78e2024a62bda6247402247aa80e",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-da979121",
        title: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E12\u9879\u56FD\u5BB6\u8BA1\u91CF\u6BD4\u5BF9\u7ED3\u679C\u7684\u901A\u544A",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-10-27",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E 12\u9879\u56FD \u5BB6\u8BA1\u91CF\u6BD4\u5BF9\u7ED3\u679C\u7684\u901A\u544A \u4E3A\u66F4\u597D\u53D1\u6325\u8BA1\u91CF\u6BD4\u5BF9\u5728\u4FDD\u969C\u91CF\u503C\u51C6\u786E\u4E00\u81F4\u3001\u652F\u6491\u8BA1\u91CF\u4E8B\u4E2D\u4E8B\u540E\u76D1\u7BA1\u7B49\u65B9\u9762\u7684\u4F5C\u7528\uFF0C\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u7EC4\u7EC7\u5B9E\u65BD\u4E86\u533B\u7528\u6CE8\u5C04\u6CF5\u548C\u8F93\u6DB2\u6CF5\u68C0\u6D4B\u4EEA\u68C0\u5B9A\u88C5\u7F6E\u8BA1\u91CF\u6BD4\u5BF9\u7B4912\u9879\u56FD\u5BB6\u8BA1\u91CF\u6BD4\u5BF9\u3002\u73B0\u5C06\u7ED3\u679C\u901A\u544A\u5982\u4E0B\uFF1A \u901A\u8FC7\u56FD\u5BB6\u8BA1\u91CF\u6BD4\u5BF9\u4E3B\u5BFC\u5B9E\u9A8C\u5BA4\u548C\u6280\u672F\u4E13\u5BB6\u5BF9\u56FD\u5BB6\u8BA1\u91CF\u6BD4\u5BF9\u7ED3\u679C\u7684\u6280\u672F\u5BA1\u67E5\u3001\u7EDF\u8BA1\u5206\u6790\u548C\u7EFC\u5408\u8BC4\u4EF7\uFF0C147\u5BB6\u6B21\u521D\u6B21\u6BD4\u5BF9\u7ED3\u679C\u7B26\u5408\u89C4\u5B9A\u8981\u6C42\uFF0C1\u5BB6\u6B21\u521D\u6B21\u6BD4\u5BF9\u7ED3\u679C\u504F\u79BB\u6B63\u5E38\u8303\u56F4\uFF0C\u7ECF\u8865\u6D4B\u540E\u8FBE\u5230\u89C4\u5B9A\u8981\u6C42\u3002 \u9644\u4EF6\uFF1A12\u9879\u56FD\u5BB6\u8BA1\u91CF\u6BD4\u5BF9\u7ED3\u679C \u5E02\u573A\u76D1\u2026",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/jls/art/2026/art_af3e0bd109e346a396eefcb767918f5c.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-27_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E12\u9879\u56FD\u5BB6\u8BA1\u91CF\u6BD4\u5BF9\u7ED3\u679C\u7684\u901A\u544A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-27_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E12\u9879\u56FD\u5BB6\u8BA1\u91CF\u6BD4\u5BF9\u7ED3\u679C\u7684\u901A\u544A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-27_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E12\u9879\u56FD\u5BB6\u8BA1\u91CF\u6BD4\u5BF9\u7ED3\u679C\u7684\u901A\u544A/original.html",
        hash: "da9791212e002258d87c93a995afe4518b6a8ea1b60672b412454825fa5ba12b",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-96f07752",
        title: "\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u5F81\u96C6\u5236\u9020\u4E1A\u9AD8\u8D28\u91CF\u6570\u636E\u96C6\u5E94\u7528\u6848\u4F8B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        doc_number: "\u56FD\u53D1\u30142025\u301511\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u901A\u77E5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-10-27",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u7533\u62A5\u5355\u4F4D\u987B\u4E3A\u5728\u4E0A\u6D77\u5E02\u884C\u653F\u533A\u57DF\u5185\u4F9D\u6CD5\u751F\u4EA7\u7ECF\u8425\u7684\u4F01\u4E8B\u4E1A\u5355\u4F4D\u3001\u793E\u4F1A\u7EC4\u7EC7\uFF0C\u5177\u6709\u72EC\u7ACB\u627F\u62C5\u6C11\u4E8B\u8D23\u4EFB\u80FD\u529B\uFF0C\u8FD1\u4E09\u5E74\u7ECF\u8425\u72B6\u51B5\u826F\u597D\uFF0C\u5728\u4FE1\u7528\u3001\u8D28\u91CF\u3001\u5B89\u5168\u548C\u73AF\u4FDD\u7B49\u65B9\u9762\u65E0\u4E0D\u826F\u8BB0\u5F55\u3002",
        source_url: "https://sheitc.sh.gov.cn/cyfz/20261027/d3edbf233ecb4324bd008b9393c71d90.html",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-27_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u5236\u9020\u4E1A\u9AD8\u8D28\u91CF\u6570\u636E\u96C6\u5F81\u96C6",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-27_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u5236\u9020\u4E1A\u9AD8\u8D28\u91CF\u6570\u636E\u96C6\u5F81\u96C6/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-27_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u5236\u9020\u4E1A\u9AD8\u8D28\u91CF\u6570\u636E\u96C6\u5F81\u96C6/original.html",
        hash: "96f0775229bd23639c2d2ee7ffb448a4168fe036d2738c15cef6054ab0a1c00b",
        version: "v1",
        first_seen: "2026-10-27",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "SH-2026-94133d3f",
        title: "\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u52A0\u5FEB\u53D1\u5C55\u65B0\u4E00\u4EE3\u667A\u80FD\u5236\u9020\u884C\u52A8\u65B9\u6848\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        doc_number: "\u6CAA\u7ECF\u4FE1\u5236\u30142026\u3015662\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u672C\u4F53"
        ],
        publish_date: "2026-10-27",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u6DF1\u5165\u8D2F\u5F7B\u843D\u5B9E\u56FD\u5BB6\u5173\u4E8E\u52A0\u5FEB\u53D1\u5C55\u65B0\u4E00\u4EE3\u667A\u80FD\u5236\u9020\u7684\u6218\u7565\u90E8\u7F72\uFF0C\u63A8\u52A8\u672C\u5E02\u5236\u9020\u4E1A\u5168\u8981\u7D20\u5168\u73AF\u8282\u5168\u6D41\u7A0B\u667A\u80FD\u5316\u8F6C\u578B\u5347\u7EA7\uFF0C\u73B0\u5C06\u300A\u4E0A\u6D77\u5E02\u52A0\u5FEB\u53D1\u5C55\u65B0\u4E00\u4EE3\u667A\u80FD\u5236\u9020\u884C\u52A8\u65B9\u6848\u300B\u5370\u53D1\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\u8BA4\u771F\u7EC4\u7EC7\u5B9E\u65BD\u3002 \u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A 2026\u5E7410\u670822\u65E5 \u4E0A\u6D77\u5E02\u52A0\u5FEB\u53D1\u5C55\u65B0\u4E00\u4EE3\u667A\u80FD\u5236\u9020\u884C\u52A8\u65B9\u6848 \u65B0\u4E00\u4EE3\u667A\u80FD\u5236\u9020\u662F\u4EBA\u5DE5\u667A\u80FD\u4E0E\u5236\u9020\u4E1A\u6DF1\u5EA6\u878D\u5408\u5F62\u6210\u7684\u5148\u8FDB\u751F\u4EA7\u65B9\u5F0F\u3002\u4E3A\u6DF1\u5165\u8D2F\u5F7B\u843D\u5B9E\u56FD\u5BB6\u53D1\u5C55\u65B0\u4E00\u4EE3\u667A\u80FD\u5236\u9020\u6218\u7565\u90E8\u7F72\uFF0C\u63A8\u52A8\u5236\u9020\u4E1A\u5168\u8981\u7D20\u5168\u73AF\u8282\u5168\u6D41\u7A0B\u667A\u80FD\u5316\u8F6C\u578B\u5347\u7EA7\uFF0C\u5236\u5B9A\u672C\u2026",
        source_url: "https://sheitc.sh.gov.cn/cyfz/20261027/b04b3f2de4c44304ae05dcf3d7e1f6f8.html",
        source_name: "\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-27_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u52A0\u5FEB\u53D1\u5C55\u65B0\u4E00\u4EE3\u667A\u80FD\u5236\u9020\u884C\u52A8\u65B9\u6848\u300B\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-27_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u52A0\u5FEB\u53D1\u5C55\u65B0\u4E00\u4EE3\u667A\u80FD\u5236\u9020\u884C\u52A8\u65B9\u6848\u300B\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-27_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u52A0\u5FEB\u53D1\u5C55\u65B0\u4E00\u4EE3\u667A\u80FD\u5236\u9020\u884C\u52A8\u65B9\u6848\u300B\u7684\u901A\u77E5/original.html",
        hash: "94133d3f811de6caa3bde3127977e516aecddafce02885ebf50db0684fe394a4",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-d459af35",
        title: "\u5173\u4E8E\u53D1\u5E03\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B\u6807\u51C6\u4F53\u7CFB\u7814\u7A76\u62A5\u544A\u300B\u53CA\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B \u57CE\u5E02\u611F\u77E5\u4F53\u7CFB\u5EFA\u8BBE\u5BFC\u5219\u300B\u7B4912\u9879\u6280\u672F\u6587\u4EF6\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u6570\u636E"
        ],
        publish_date: "2026-10-26",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u5173\u4E8E\u6DF1\u5316\u667A\u6167\u57CE\u5E02\u53D1\u5C55 \u63A8\u8FDB\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B\u7684\u6307\u5BFC\u610F\u89C1\u300B\u300A\u6DF1\u5316\u667A\u6167\u57CE\u5E02\u53D1\u5C55 \u63A8\u8FDB\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B\u884C\u52A8\u8BA1\u5212\u300B\u7B49\u653F\u7B56\u6587\u4EF6\u8981\u6C42\uFF0C\u5145\u5206\u53D1\u6325\u6807\u51C6\u5728\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B\u53D1\u5C55\u65B9\u9762\u7684\u89C4\u8303\u548C\u5F15\u5BFC\u4F5C\u7528\uFF0C\u5728\u56FD\u5BB6\u6570\u636E\u5C40\u6307\u5BFC\u4E0B\uFF0C\u5168\u56FD\u6570\u636E\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\uFF08\u4EE5\u4E0B\u7B80\u79F0\u201C\u5168\u56FD\u6570\u6807\u59D4\u201D\uFF09\u79D8\u4E66\u5904\u7EC4\u7EC7\u7814\u5236\u4E86\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B\u6807\u51C6\u4F53\u7CFB\u7814\u7A76\u62A5\u544A\u300B\u53CA\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B \u57CE\u5E02\u611F\u77E5\u4F53\u7CFB\u5EFA\u8BBE\u5BFC\u5219\u300B\u7B4912\u9879\u6280\u672F\u6587\u4EF6\uFF08\u89C1\u9644\u4EF61-13\uFF09\uFF0C\u7ECF\u5145\u5206\u8C03\u7814\u3001\u591A\u8F6E\u7814\u8BA8\u3001\u5F81\u6C42\u591A\u65B9\u2026",
        source_url: "https://www.nda.gov.cn/sjj/zwgk/tzgg/1026/20261026210239813554415_pc.html",
        source_name: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-26_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u53D1\u5E03\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B\u6807\u51C6\u4F53\u7CFB\u7814\u7A76\u62A5\u544A\u300B\u53CA\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B_\u57CE\u5E02\u611F\u77E5\u4F53\u7CFB\u5EFA\u8BBE\u5BFC\u5219\u300B\u7B4912\u9879\u6280\u672F\u6587\u4EF6\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-26_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u53D1\u5E03\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B\u6807\u51C6\u4F53\u7CFB\u7814\u7A76\u62A5\u544A\u300B\u53CA\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B_\u57CE\u5E02\u611F\u77E5\u4F53\u7CFB\u5EFA\u8BBE\u5BFC\u5219\u300B\u7B4912\u9879\u6280\u672F\u6587\u4EF6\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-26_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u53D1\u5E03\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B\u6807\u51C6\u4F53\u7CFB\u7814\u7A76\u62A5\u544A\u300B\u53CA\u300A\u57CE\u5E02\u5168\u57DF\u6570\u5B57\u5316\u8F6C\u578B_\u57CE\u5E02\u611F\u77E5\u4F53\u7CFB\u5EFA\u8BBE\u5BFC\u5219\u300B\u7B4912\u9879\u6280\u672F\u6587\u4EF6\u7684\u901A\u77E5/original.html",
        hash: "d459af35a4233232042348a5d043aa26b2a5ecf2c4814ec4c3fea67ac972dd4a",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-7d364e2a",
        title: "\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u83B7\u5956\u9879\u76EE\u540D\u5355\u7684\u516C\u793A",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "\u56FD\u6570\u653F\u7B56\u30142026\u301518\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-10-24",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u6309\u7167\u300A\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7684\u901A\u77E5\u300B\uFF08\u56FD\u6570\u653F\u7B56\u30142026\u301518\u53F7\uFF09\u6709\u5173\u5B89\u6392\uFF0C10\u670820\u65E5-21\u65E5\uFF0C2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7EC4\u59D4\u4F1A\u7EC4\u7EC7\u5F00\u5C55\u4E86\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u3002\u7ECF\u4E13\u5BB6\u4E25\u683C\u8BC4\u5BA1\u3001\u516C\u8BC1\u4EBA\u5458\u516C\u8BC1\u4EE5\u53CA\u76F8\u5173\u90E8\u59D4\u4EE3\u8868\u73B0\u573A\u76D1\u7763\uFF0C\u5F62\u6210\u5168\u56FD\u603B\u51B3\u8D5B\u83B7\u5956\u9879\u76EE\u540D\u5355\u3002\u73B0\u5C062026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u83B7\u5956\u9879\u76EE\u540D\u5355\u4E88\u4EE5\u516C\u793A\u3002\u5982\u6709\u5F02\u8BAE\uFF0C\u8BF7\u4E8E10\u670826\u65E5\u524D\u5B9E\u540D\u53CD\u9988\u81F32026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7EC4\u59D4\u4F1A\u79D8\u4E66\u5904\u529E\u516C\u5BA4\uFF0C\u5E76\u63D0\u4F9B\u76F8\u5E94\u7684\u4F50\u8BC1\u6750\u6599\u548C\u8054\u7CFB\u65B9\u5F0F\u3002\u2026",
        source_url: "https://www.nda.gov.cn/sjj/zwgk/tzgg/1024/20261024184710828836536_pc.html",
        source_name: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-24_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u83B7\u5956\u9879\u76EE\u540D\u5355\u7684\u516C\u793A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-24_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u83B7\u5956\u9879\u76EE\u540D\u5355\u7684\u516C\u793A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-24_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u83B7\u5956\u9879\u76EE\u540D\u5355\u7684\u516C\u793A/original.html",
        hash: "7d364e2a1214b9099413ad905a5d410d882378a19e5fc177742499a3e76f8728",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-6d3dad69",
        title: "\u56DB\u90E8\u95E8\u5173\u4E8E\u8FDB\u4E00\u6B65\u9632\u8303\u4E0D\u826F\u4E2D\u4ECB\u673A\u6784\u5F71\u54CD\u4F18\u8D28\u4E2D\u5C0F\u4F01\u4E1A\u57F9\u80B2\u8BA4\u5B9A\u7684\u901A\u77E5",
        issuer: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        doc_number: "\u5DE5\u4FE1\u5385\u8054\u4F01\u4E1A\u30142026\u301540\u53F7",
        level: "\u90E8\u59D4",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-10-23",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u529E\u516C\u5385 \u56FD\u5BB6\u7F51\u4FE1\u529E\u79D8\u4E66\u5C40 \u7A0E\u52A1\u603B\u5C40\u529E\u516C\u5385 \u56FD\u5BB6\u77E5\u8BC6\u4EA7\u6743\u5C40\u529E\u516C\u5BA4 \u5173\u4E8E\u8FDB\u4E00\u6B65\u9632\u8303\u4E0D\u826F\u4E2D\u4ECB\u673A\u6784\u5F71\u54CD\u4F18\u8D28\u4E2D\u5C0F\u4F01\u4E1A\u57F9\u80B2\u8BA4\u5B9A\u7684\u901A\u77E5 \u5DE5\u4FE1\u5385\u8054\u4F01\u4E1A\u30142026\u301540\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u4E2D\u5C0F\u4F01\u4E1A\u4E3B\u7BA1\u90E8\u95E8\u3001\u4E92\u8054\u7F51\u4FE1\u606F\u529E\u516C\u5BA4\u3001\u7A0E\u52A1\u5C40\u3001\u77E5\u8BC6\u4EA7\u6743\u5C40\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u515A\u4E2D\u592E\u3001\u56FD\u52A1\u9662\u6709\u5173\u51B3\u7B56\u90E8\u7F72\uFF0C\u8FDB\u4E00\u6B65\u8425\u9020\u826F\u597D\u57F9\u80B2\u751F\u6001\uFF0C\u9632\u8303\u4E0D\u826F\u4E2D\u4ECB\u673A\u6784\u5F71\u54CD\uFF0C\u6301\u7EED\u64E6\u4EAE\u4E13\u7CBE\u7279\u65B0\u201C\u91D1\u5B57\u62DB\u724C\u201D\uFF0C\u73B0\u5C06\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u5B8C\u5584\u8BA4\u5B9A\u7BA1\u7406\u3002\u5728\u4E13\u7CBE\u7279\u2026",
        source_url: "https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/art/2026/art_7cce197766e34445bf82d716b017856d.html",
        source_name: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-23_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u56DB\u90E8\u95E8\u5173\u4E8E\u8FDB\u4E00\u6B65\u9632\u8303\u4E0D\u826F\u4E2D\u4ECB\u673A\u6784\u5F71\u54CD\u4F18\u8D28\u4E2D\u5C0F\u4F01\u4E1A\u57F9\u80B2\u8BA4\u5B9A\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-23_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u56DB\u90E8\u95E8\u5173\u4E8E\u8FDB\u4E00\u6B65\u9632\u8303\u4E0D\u826F\u4E2D\u4ECB\u673A\u6784\u5F71\u54CD\u4F18\u8D28\u4E2D\u5C0F\u4F01\u4E1A\u57F9\u80B2\u8BA4\u5B9A\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u7533\u62A5/2026-10-23_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u56DB\u90E8\u95E8\u5173\u4E8E\u8FDB\u4E00\u6B65\u9632\u8303\u4E0D\u826F\u4E2D\u4ECB\u673A\u6784\u5F71\u54CD\u4F18\u8D28\u4E2D\u5C0F\u4F01\u4E1A\u57F9\u80B2\u8BA4\u5B9A\u7684\u901A\u77E5/original.html",
        hash: "6d3dad69f4d1043559e992c1d868efd4b673b8628420998ad784b0cd41d34448",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-50b59261",
        title: "\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u7B49\u516B\u90E8\u95E8\u5173\u4E8E\u5370\u53D1\u300A\u4EA7\u4E1A\u57FA\u7840\u80FD\u529B\u63D0\u5347\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5",
        issuer: "\u5DE5\u4FE1\u90E8",
        doc_number: "\u5DE5\u4FE1\u90E8\u8054\u89C4\u30142026\u3015208\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u4E13\u9879\u89C4\u5212",
        theme: [
          "\u89C4\u5212",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [],
        publish_date: "2026-10-22",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5DE5\u4FE1\u90E8\u8054\u89C4\u30142026\u3015208\u53F7\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u4E3B\u7BA1\u90E8\u95E8\u3001\u53D1\u5C55\u6539\u9769\u59D4\u3001\u6559\u80B2\u5385\uFF08\u6559\u59D4\u3001\u5C40\uFF09\u3001\u8D22\u653F\u5385\uFF08\u5C40\uFF09\u3001\u4EBA\u529B\u8D44\u6E90\u793E\u4F1A\u4FDD\u969C\u5385\uFF08\u5C40\uFF09\u3001\u56FD\u8D44\u59D4\u3001\u5E02\u573A\u76D1\u7BA1\u5C40\uFF08\u5385\u3001\u59D4\uFF09\u3001\u56FD\u9632\u79D1\u6280\u5DE5\u4E1A\u7BA1\u7406\u90E8\u95E8\uFF0C\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u901A\u4FE1\u7BA1\u7406\u5C40\uFF0C\u5404\u76F8\u5173\u5355\u4F4D\uFF1A\u73B0\u5C06\u300A\u4EA7\u4E1A\u57FA\u7840\u80FD\u529B\u63D0\u5347\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\uFF0C\u8BA4\u771F\u8D2F\u5F7B\u5B9E\u65BD\u3002",
        source_url: "https://www.miit.gov.cn/jgsj/ghs/wjfb/art/2026/art_a47f52f26c394f07a32ef4acc6ed2f18.html",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-10-22_\u5DE5\u4FE1\u90E8_\u4EA7\u4E1A\u57FA\u7840\u80FD\u529B\u63D0\u5347\u5341\u4E94\u4E94\u89C4\u5212",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-10-22_\u5DE5\u4FE1\u90E8_\u4EA7\u4E1A\u57FA\u7840\u80FD\u529B\u63D0\u5347\u5341\u4E94\u4E94\u89C4\u5212/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-10-22_\u5DE5\u4FE1\u90E8_\u4EA7\u4E1A\u57FA\u7840\u80FD\u529B\u63D0\u5347\u5341\u4E94\u4E94\u89C4\u5212/original.html",
        hash: "50b592613b95053f4613f425f4c19552968f9b1ac901d6a15e8db3f24d65fd1d",
        version: "v1",
        first_seen: "2026-10-22",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "MIN-2026-4196b0f4",
        title: "\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u5173\u4E8E\u5F00\u5C55\u4E13\u7CBE\u7279\u65B0\u8D4B\u80FD\u4E2D\u5FC3\u5EFA\u8BBE\u5DE5\u4F5C\u7684\u901A\u77E5",
        issuer: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        doc_number: "\u5DE5\u4FE1\u90E8\u4F01\u4E1A\u51FD\u30142026\u3015350\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-10-21",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5DE5\u4FE1\u90E8\u4F01\u4E1A\u51FD\u30142026\u3015350\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u4E2D\u5C0F\u4F01\u4E1A\u4E3B\u7BA1\u90E8\u95E8\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u515A\u4E2D\u592E\u3001\u56FD\u52A1\u9662\u5173\u4E8E\u4FC3\u8FDB\u4E2D\u5C0F\u4F01\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\u7684\u51B3\u7B56\u90E8\u7F72\uFF0C\u6784\u5EFA\u4FC3\u8FDB\u4E13\u7CBE\u7279\u65B0\u4E2D\u5C0F\u4F01\u4E1A\u53D1\u5C55\u58EE\u5927\u673A\u5236\uFF0C\u56F4\u7ED5\u4E2D\u5C0F\u4F01\u4E1A\u4E13\u7CBE\u7279\u65B0\u53D1\u5C55\u9700\u6C42\uFF0C\u56E0\u5730\u5236\u5B9C\u6253\u9020\u4E00\u6279\u4E13\u7CBE\u7279\u65B0\u8D4B\u80FD\u4E2D\u5FC3\u3002\u6709\u5173\u5DE5\u4F5C\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u5EFA\u8BBE\u76EE\u6807 \u4EE5\u4E60\u8FD1\u5E73\u65B0\u65F6\u4EE3\u4E2D\u56FD\u7279\u8272\u793E\u4F1A\u4E3B\u4E49\u601D\u60F3\u4E3A\u6307\u5BFC\uFF0C\u6DF1\u5165\u8D2F\u5F7B\u515A\u7684\u4E8C\u5341\u5927\u548C\u4E8C\u5341\u5C4A\u5386\u6B21\u5168\u4F1A\u7CBE\u795E\uFF0C\u56F4\u7ED5\u63A8\u52A8\u79D1\u6280\u521B\u65B0\u548C\u4EA7\u4E1A\u521B\u65B0\u6DF1\u5EA6\u878D\u5408\uFF0C\u5F3A\u5316\u4F01\u4E1A\u79D1\u6280\u521B\u65B0\u4E3B\u4F53\u2026",
        source_url: "https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/art/2026/art_d1f358afed144620b2e9b3180d0b19ed.html",
        source_name: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-21_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u5173\u4E8E\u5F00\u5C55\u4E13\u7CBE\u7279\u65B0\u8D4B\u80FD\u4E2D\u5FC3\u5EFA\u8BBE\u5DE5\u4F5C\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-21_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u5173\u4E8E\u5F00\u5C55\u4E13\u7CBE\u7279\u65B0\u8D4B\u80FD\u4E2D\u5FC3\u5EFA\u8BBE\u5DE5\u4F5C\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-21_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u5173\u4E8E\u5F00\u5C55\u4E13\u7CBE\u7279\u65B0\u8D4B\u80FD\u4E2D\u5FC3\u5EFA\u8BBE\u5DE5\u4F5C\u7684\u901A\u77E5/original.html",
        hash: "4196b0f455063eadbbbfc35eceed30421d16d877e021d0f32bdc56c38b1a9cd5",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-190cc57f",
        title: "\u5173\u4E8E2026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u62DF\u7ACB\u9879\u9879\u76EE\u7684\u516C\u793A",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "\u56FD\u5E02\u76D1\u529E\u53D1\u30142023\u301536\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u6570\u636E"
        ],
        publish_date: "2026-10-19",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5173\u4E8E2026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u62DF\u7ACB\u9879\u9879\u76EE\u7684\u516C\u793A \u4E3A\u6DF1\u5165\u8D2F\u5F7B\u843D\u5B9E\u300A\u56FD\u5BB6\u6807\u51C6\u5316\u53D1\u5C55\u7EB2\u8981\u300B\uFF0C\u5145\u5206\u53D1\u6325\u6807\u51C6\u5316\u5BF9\u5E02\u573A\u76D1\u7BA1\u4E1A\u52A1\u7684\u652F\u6491\u4FDD\u969C\u4F5C\u7528\uFF0C\u6839\u636E\u300A\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u7BA1\u7406\u529E\u6CD5\u300B\u3001\u300A\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u5236\u5B9A\u7BA1\u7406\u5B9E\u65BD\u7EC6\u5219\u300B\uFF08\u56FD\u5E02\u76D1\u529E\u53D1\u30142023\u301536\u53F7\uFF09\u7B49\u6709\u5173\u89C4\u5B9A\uFF0C\u4E2D\u56FD\u7F51\u7EDC\u5B89\u5168\u5BA1\u67E5\u8BA4\u8BC1\u548C\u5E02\u573A\u76D1\u7BA1\u5927\u6570\u636E\u4E2D\u5FC3\u7EC4\u7EC7\u5F00\u5C55\u4E862026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u3002\u7ECF\u5404\u5355\u4F4D\u7533\u62A5\u3001\u4E1A\u52A1\u4E3B\u7BA1\u53F8\u5C40\u521D\u5BA1\u3001\u4E13\u59D4\u4F1A\u4E13\u5BB6\u8BC4\u5BA1\uFF0C\u62DF\u5BF9\u300A\u627F\u538B\u8BBE\u5907\u7528\u589E\u6750\u5236\u9020\u91D1\u5C5E\u94A2\u7BA1\u4E0E\u7BA1\u4EF6\u300B\u7B4935\u9879\u2026",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/wszx/art/2026/art_920d3e47e10e4fc7817d655b08fe7158.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-19_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5173\u4E8E2026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u62DF\u7ACB\u9879\u9879\u76EE\u7684\u516C\u793A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-19_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5173\u4E8E2026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u62DF\u7ACB\u9879\u9879\u76EE\u7684\u516C\u793A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-19_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5173\u4E8E2026\u5E74\u5EA6\u5E02\u573A\u76D1\u7BA1\u884C\u4E1A\u6807\u51C6\u62DF\u7ACB\u9879\u9879\u76EE\u7684\u516C\u793A/original.html",
        hash: "190cc57fab32b7d1dc21edde2b558ebf19aadd572a224c325fcfaa2589a7a36f",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-3f846b95",
        title: "\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202617",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-10-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u76F8\u5173\u90E8\u95E8\u3001\u4F01\u4E1A\uFF1A \u6839\u636E\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u6768\u5546\u52A1\u59D4\u89C4\u30142021\u30153\u53F7\uFF09\u548C\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\uFF082025\u7248\uFF09\u300B\u7684\u76F8\u5173\u89C4\u5B9A\u548C\u8981\u6C42\uFF0C\u7ECF\u6C47\u603B\u8BC4\u5BA1\u4E13\u5BB6\u548C\u7EFC\u5408\u8BC4\u4EF7\u610F\u89C1\uFF0C\u4E0A\u6D77\u534E\u52B1\u632F\u73AF\u4FDD\u79D1\u6280\u6709\u9650\u516C\u53F8\u548C\u4E0A\u6D77\u8FC8\u5916\u8FEA\u7F51\u7EDC\u79D1\u6280\u6709\u9650\u516C\u53F82\u5BB6\u4F01\u4E1A\u88AB\u8BA4\u5B9A\u4E3A2026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u3002 \u7279\u6B64\u901A\u77E5\u3002 \u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u79D1\u6280\u548C\u7ECF\u6D4E\u59D4\u5458\u4F1A 2026\u5E7410\u670816\u65E5",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/292/5528.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-10-16_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-10-16_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-10-16_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5/original.html",
        hash: "3f846b95ebc4e28c7140ba174da1ba71d2cb1082c9188155c376c99a07141045",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-7b021eac",
        title: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u540C\u610F\u5F00\u5C55\u667A\u6167\u8BA1\u91CF\u76D1\u7BA1\u8BD5\u70B9\u7684\u6279\u590D",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-10-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u540C\u610F\u5F00\u5C55\u667A\u6167\u8BA1\u91CF\u76D1\u7BA1\u8BD5\u70B9\u7684\u6279\u590D \u5317\u4EAC\u5E02\u3001\u4E0A\u6D77\u5E02\u3001\u6C5F\u82CF\u7701\u3001\u56DB\u5DDD\u7701\u5E02\u573A\u76D1\u7BA1\u5C40\uFF1A \u4F60\u4EEC \u5173\u4E8E\u7533\u8BF7\u5F00\u5C55\u667A\u6167\u8BA1\u91CF\u76D1\u7BA1\u8BD5\u70B9\u7684\u8BF7\u793A \u5DF2 \u6536\u6089\u3002\u7ECF\u7814\u7A76\uFF0C\u73B0\u6279\u590D\u5982\u4E0B\uFF1A \u4E00\u3001\u539F\u5219\u540C\u610F \u5317\u4EAC\u5E02\u3001\u4E0A\u6D77\u5E02\u3001\u6C5F\u82CF\u7701\u3001\u56DB\u5DDD\u7701 \u5E02\u573A\u76D1\u7BA1\u5C40\u7EC4\u7EC7\u5F00\u5C55\u667A\u6167\u8BA1\u91CF\u76D1\u7BA1\u8BD5\u70B9\u5DE5\u4F5C\uFF0C\u8BD5\u70B9\u671F\u9650\u81EA\u6279\u590D\u4E4B\u65E5\u8D77\u81F3 202 8 \u5E74 12 \u6708 3 1 \u65E5\u6B62\u3002 \u4E8C\u3001\u8BD5\u70B9\u533A\u57DF\u3002 \u5317\u4EAC\u5E02\uFF1B\u4E0A\u6D77\u5E02\uFF1B\u6C5F\u82CF\u7701\uFF1A \u5357\u4EAC\u5E02\u6C5F\u5317\u65B0\u533A \uFF0C \u65E0\u9521\u5E02\u6881\u6EAA\u533A \uFF0C \u5E38\u5DDE\u5E02\u65B0\u5317\u533A \uFF0C \u82CF\u5DDE\u5E02\u592A\u4ED3\u5E02 \uFF0C \u8FDE\u4E91\u6E2F\u2026",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/jls/art/2026/art_da17e0f67ad646a8a32917a495d216b5.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u540C\u610F\u5F00\u5C55\u667A\u6167\u8BA1\u91CF\u76D1\u7BA1\u8BD5\u70B9\u7684\u6279\u590D",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u540C\u610F\u5F00\u5C55\u667A\u6167\u8BA1\u91CF\u76D1\u7BA1\u8BD5\u70B9\u7684\u6279\u590D/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u5173\u4E8E\u540C\u610F\u5F00\u5C55\u667A\u6167\u8BA1\u91CF\u76D1\u7BA1\u8BD5\u70B9\u7684\u6279\u590D/original.html",
        hash: "7b021eac16e0d04e66b8a3826e3915e7f1f71b0b4adfb6bbfb4efd887d10cb4f",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-9ebe46f8",
        title: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u7B49\u516B\u90E8\u95E8\u5173\u4E8E\u5370\u53D1 \u300A\u68C0\u9A8C\u68C0\u6D4B\u4FC3\u8FDB\u4EA7\u4E1A\u4F18\u5316\u5347\u7EA7\u8BD5\u70B9\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-10-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u7B49\u516B\u90E8\u95E8\u5173\u4E8E\u5370\u53D1 \u300A\u68C0\u9A8C\u68C0\u6D4B\u4FC3\u8FDB\u4EA7\u4E1A\u4F18\u5316\u5347\u7EA7\u8BD5\u70B9\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u548C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u5E02\u573A\u76D1\u7BA1\u5C40\uFF08\u5385\u3001\u59D4\uFF09\u3001\u751F\u6001\u73AF\u5883\u5385\uFF08\u5C40\uFF09\u3001\u4F4F\u623F\u548C\u57CE\u4E61\u5EFA\u8BBE\u5385\uFF08\u59D4\u3001\u7BA1\u59D4\u3001\u5C40\uFF09\u3001\u6C34\u5229\uFF08\u6C34\u52A1\uFF09\u5385\uFF08\u5C40\uFF09\u3001\u519C\u4E1A\u519C\u6751\uFF08\u519C\u7267\uFF09\u5385\uFF08\u5C40\u3001\u59D4\uFF09\u3001\u56FD\u8D44\u59D4\u3001\u80FD\u6E90\u5C40\uFF08\u80FD\u6E90\u4E3B\u7BA1\u90E8\u95E8\uFF09\u3001\u6C11\u822A\u5404\u5730\u533A\u7BA1\u7406\u5C40\uFF0C\u5404\u4E2D\u592E\u4F01\u4E1A\uFF0C\u5404\u68C0\u9A8C\u68C0\u6D4B\u673A\u6784\u3001\u76F8\u5173\u884C\u4E1A\u534F\u5B66\u4F1A\uFF1A \u73B0\u5C06\u300A\u68C0\u9A8C\u68C0\u6D4B\u4FC3\u8FDB\u4EA7\u4E1A\u4F18\u5316\u5347\u7EA7\u8BD5\u70B9\u5DE5\u4F5C\u65B9\u6848\u300B\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\u8BA4\u771F\u8D2F\u5F7B\u843D\u5B9E\u3002 \u5E02\u573A\u76D1\u7BA1\u603B\u5C40 \u751F\u6001\u73AF\u2026",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/rkjcs/art/2026/art_ff538767267249978dbf4a0955616836.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u7B49\u516B\u90E8\u95E8\u5173\u4E8E\u5370\u53D1_\u300A\u68C0\u9A8C\u68C0\u6D4B\u4FC3\u8FDB\u4EA7\u4E1A\u4F18\u5316\u5347\u7EA7\u8BD5\u70B9\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u7B49\u516B\u90E8\u95E8\u5173\u4E8E\u5370\u53D1_\u300A\u68C0\u9A8C\u68C0\u6D4B\u4FC3\u8FDB\u4EA7\u4E1A\u4F18\u5316\u5347\u7EA7\u8BD5\u70B9\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u7B49\u516B\u90E8\u95E8\u5173\u4E8E\u5370\u53D1_\u300A\u68C0\u9A8C\u68C0\u6D4B\u4FC3\u8FDB\u4EA7\u4E1A\u4F18\u5316\u5347\u7EA7\u8BD5\u70B9\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5/original.html",
        hash: "9ebe46f8593de3ead74cb3f30841796f5163337ba42446cd4fdd31ac878fadf1",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-fbc88071",
        title: "\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u5F00\u5C552026\u5E74\u4E16\u754C\u6807\u51C6\u65E5\u5BA3\u4F20\u6D3B\u52A8\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "\u56FD\u6807\u59D4\u53D1\u30142026\u301557\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-10-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u6807\u59D4\u53D1\u30142026\u301557\u53F7 \u4E2D\u592E\u548C\u56FD\u52A1\u9662\u6709\u5173\u90E8\u95E8\u529E\u516C\u5385\uFF08\u529E\u516C\u5BA4\u3001\u7EFC\u5408\u53F8\uFF09\uFF0C\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u548C\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u5E02\u573A\u76D1\u7BA1\u5C40\uFF08\u5385\u3001\u59D4\uFF09\uFF0C\u6807\u51C6\u9662\u3001\u8D28\u68C0\u9662\u3001\u6807\u51C6\u5BA1\u8BC4\u4E2D\u5FC3\u3001\u6807\u51C6\u51FA\u7248\u793E\uFF1A 2026\u5E7410\u670814\u65E5\u662F\u7B2C57\u5C4A\u4E16\u754C\u6807\u51C6\u65E5\u3002\u4ECA\u5E74\u4E16\u754C\u6807\u51C6\u65E5\u7684\u4E3B\u9898\u4E3A\u201C\u7F8E\u597D\u4E16\u754C\u7684\u5171\u540C\u613F\u666F\uFF1A\u805A\u7126\u8054\u5408\u56FD\u53EF\u6301\u7EED\u53D1\u5C55\u76EE\u68077\u2014\u2014\u7ECF\u6D4E\u9002\u7528\u7684\u6E05\u6D01\u80FD\u6E90\u201D\u3002\u4E3A\u5BA3\u4F20\u6807\u51C6\u5316\u7406\u5FF5\uFF0C\u66F4\u597D\u53D1\u6325\u6807\u51C6\u5316\u5BF9\u63A8\u52A8\u7EFF\u8272\u4F4E\u78B3\u8F6C\u578B\u548C\u4FC3\u8FDB\u9AD8\u8D28\u91CF\u53D1\u5C55\u7684\u57FA\u7840\u6027\u3001\u5F15\u9886\u6027\u4F5C\u7528\uFF0C\u73B0\u5C31\u5F00\u5C552026\u5E74\u4E16\u754C\u6807\u51C6\u65E5\u5BA3\u4F20\u6D3B\u2026",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_9b3b4ec99fdc4011a93a2773eaca0b67.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u5F00\u5C552026\u5E74\u4E16\u754C\u6807\u51C6\u65E5\u5BA3\u4F20\u6D3B\u52A8\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u5F00\u5C552026\u5E74\u4E16\u754C\u6807\u51C6\u65E5\u5BA3\u4F20\u6D3B\u52A8\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u5F00\u5C552026\u5E74\u4E16\u754C\u6807\u51C6\u65E5\u5BA3\u4F20\u6D3B\u52A8\u7684\u901A\u77E5/original.html",
        hash: "fbc88071b9badb9b2a6b5a0c1497652c3ec2e566dce2c845bd0fbdc59d677771",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-e925ae3a",
        title: "\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u7EC8\u6B6213\u9879\u56FD\u5BB6\u6807\u51C6\u8BA1\u5212\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-10-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u52A1\u9662\u5404\u6709\u5173\u90E8\u95E8\u529E\u516C\u5385\uFF08\u529E\u516C\u5BA4\u3001\u7EFC\u5408\u53F8\uFF09\uFF0C\u6709\u5173\u5168\u56FD\u4E13\u4E1A\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\uFF1A \u7ECF\u7814\u7A76\uFF0C\u56FD\u5BB6\u6807\u51C6\u59D4\u51B3\u5B9A\u7EC8\u6B6213\u9879\u56FD\u5BB6\u6807\u51C6\u8BA1\u5212\uFF0C\u8BF7\u9488\u5BF9\u672C\u6279\u7EC8\u6B62\u8BA1\u5212\u9879\u76EE\u6240\u53CD\u6620\u7684\u95EE\u9898\uFF0C\u52A0\u5F3A\u9879\u76EE\u7BA1\u7406\uFF0C\u5F3A\u5316\u53EF\u884C\u6027\u548C\u5FC5\u8981\u6027\u8BC4\u4F30\uFF0C\u63D0\u9AD8\u9879\u76EE\u7ACB\u9879\u8D28\u91CF\u3002 \u56FD\u5BB6\u6807\u51C6\u59D4 2026\u5E749\u670829\u65E5 \uFF08\u6B64\u4EF6\u516C\u5F00\u53D1\u5E03\uFF09 \u9644\u4EF6\u4E0B\u8F7D \u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u7EC8\u6B6213\u9879\u56FD\u5BB6\u6807\u51C6\u8BA1\u5212\u7684\u901A\u77E5-\u6E05\u5355.wps \u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u7EC8\u6B6213\u9879\u56FD\u5BB6\u6807\u51C6\u8BA1\u5212\u7684\u901A\u77E5.pdf",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_429a7486866b4bc4ac4146043ae9210f.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u7EC8\u6B6213\u9879\u56FD\u5BB6\u6807\u51C6\u8BA1\u5212\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u7EC8\u6B6213\u9879\u56FD\u5BB6\u6807\u51C6\u8BA1\u5212\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6807\u51C6\u59D4\u5173\u4E8E\u7EC8\u6B6213\u9879\u56FD\u5BB6\u6807\u51C6\u8BA1\u5212\u7684\u901A\u77E5/original.html",
        hash: "e925ae3af2ef12086378ef8d781fa5c8cef8549a68b6568aeb007a5117c41019",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-6eff24fd",
        title: "\u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u667A\u80FD\u8BA1\u7B97\u56FE\u8BA1\u7B97\u53C2\u8003\u67B6\u6784\u300B\u7B4939\u9879\u56FD\u5BB6\u6807\u51C6\u5316\u6307\u5BFC\u6027\u6280\u672F\u6587\u4EF6\u7684\u516C\u544A",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-10-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u603B\u5C40\uFF08\u56FD\u5BB6\u6807\u51C6\u5316\u7BA1\u7406\u59D4\u5458\u4F1A\uFF09\u6279\u51C6\u300A\u667A\u80FD\u8BA1\u7B97 \u56FE\u8BA1\u7B97\u53C2\u8003\u67B6\u6784\u300B\u7B4939\u9879\u56FD\u5BB6\u6807\u51C6\u5316\u6307\u5BFC\u6027\u6280\u672F\u6587\u4EF6\uFF0C\u73B0\u4E88\u4EE5\u516C\u544A\u3002 \u56FD\u5BB6\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u603B\u5C40 \u56FD\u5BB6\u6807\u51C6\u5316\u7BA1\u7406\u59D4\u5458\u4F1A 2026\u5E749\u670824\u65E5 \u9644\u4EF6\u4E0B\u8F7D \u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u667A\u80FD\u8BA1\u7B97 \u56FE\u8BA1\u7B97\u53C2\u8003\u67B6\u6784\u300B\u7B4939\u9879\u56FD\u5BB6\u6807\u51C6\u5316\u6307\u5BFC\u6027\u6280\u672F\u6587\u4EF6\u7684\u516C\u544A-\u6E05\u5355.wps \u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u667A\u80FD\u8BA1\u7B97 \u56FE\u8BA1\u7B97\u53C2\u8003\u67B6\u6784\u300B\u7B4939\u9879\u56FD\u5BB6\u6807\u51C6\u5316\u6307\u5BFC\u6027\u6280\u672F\u6587\u4EF6\u7684\u516C\u544A.pdf",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_7a697628506a4d6abf7e6b0cedbc1c84.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u667A\u80FD\u8BA1\u7B97\u56FE\u8BA1\u7B97\u53C2\u8003\u67B6\u6784\u300B\u7B4939\u9879\u56FD\u5BB6\u6807\u51C6\u5316\u6307\u5BFC\u6027\u6280\u672F\u6587\u4EF6\u7684\u516C\u544A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u667A\u80FD\u8BA1\u7B97\u56FE\u8BA1\u7B97\u53C2\u8003\u67B6\u6784\u300B\u7B4939\u9879\u56FD\u5BB6\u6807\u51C6\u5316\u6307\u5BFC\u6027\u6280\u672F\u6587\u4EF6\u7684\u516C\u544A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u667A\u80FD\u8BA1\u7B97\u56FE\u8BA1\u7B97\u53C2\u8003\u67B6\u6784\u300B\u7B4939\u9879\u56FD\u5BB6\u6807\u51C6\u5316\u6307\u5BFC\u6027\u6280\u672F\u6587\u4EF6\u7684\u516C\u544A/original.html",
        hash: "6eff24fd33604af524b64ac04e7dfe189292d2492e8464b580073975b34e4822",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-049e8d05",
        title: "\u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u6D88\u9632\u8F66 \u7B2C12\u90E8\u5206\uFF1A\u4E3E\u9AD8\u6D88\u9632\u8F66\u300B\u7B4910\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u7684\u516C\u544A",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-10-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u603B\u5C40\uFF08\u56FD\u5BB6\u6807\u51C6\u5316\u7BA1\u7406\u59D4\u5458\u4F1A\uFF09\u6279\u51C6\u300A\u6D88\u9632\u8F66 \u7B2C12\u90E8\u5206\uFF1A\u4E3E\u9AD8\u6D88\u9632\u8F66\u300B\u7B4910\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\uFF0C\u73B0\u4E88\u4EE5\u516C\u544A\u3002 \u56FD\u5BB6\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u603B\u5C40 \u56FD\u5BB6\u6807\u51C6\u5316\u7BA1\u7406\u59D4\u5458\u4F1A 2026\u5E749\u670828\u65E5 \u9644\u4EF6\u4E0B\u8F7D \u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u6D88\u9632\u8F66 \u7B2C12\u90E8\u5206\uFF1A\u4E3E\u9AD8\u6D88\u9632\u8F66\u300B\u7B4910\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u7684\u516C\u544A-\u6E05\u5355.wps \u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u6D88\u9632\u8F66 \u7B2C12\u90E8\u5206\uFF1A\u4E3E\u9AD8\u6D88\u9632\u8F66\u300B\u7B4910\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u7684\u516C\u544A.pdf",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_b1fe1c9ffc9e4583b8bd54515fdfff58.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u6D88\u9632\u8F66_\u7B2C12\u90E8\u5206\uFF1A\u4E3E\u9AD8\u6D88\u9632\u8F66\u300B\u7B4910\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u7684\u516C\u544A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u6D88\u9632\u8F66_\u7B2C12\u90E8\u5206\uFF1A\u4E3E\u9AD8\u6D88\u9632\u8F66\u300B\u7B4910\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u7684\u516C\u544A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u6279\u51C6\u53D1\u5E03\u300A\u6D88\u9632\u8F66_\u7B2C12\u90E8\u5206\uFF1A\u4E3E\u9AD8\u6D88\u9632\u8F66\u300B\u7B4910\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u7684\u516C\u544A/original.html",
        hash: "049e8d0562e1ce57fe4e3d91e0b1822fe7964961e11e1d2b85c3491d1990215c",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-29ca7940",
        title: "\u5173\u4E8E\u5F81\u6C42\u300A\u94DC\u5408\u91D1\u9632\u7206\u5DE5\u5177\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B496\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-10-16",
        effective_date: "",
        deadline: "2026-11-12",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u7ECF\u7814\u7A76\uFF0C\u73B0\u5BF9\u300A\u94DC\u5408\u91D1\u9632\u7206\u5DE5\u5177\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B496\u9879\u62DF\u7ACB\u9879\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u516C\u5F00\u5F81\u6C42\u610F\u89C1\uFF0C\u5F81\u6C42\u610F\u89C1\u622A\u6B62\u65F6\u95F4\u4E3A2026\u5E7411\u670812\u65E5\u3002\u8BF7\u767B\u5F55\u6807\u51C6\u6280\u672F\u53F8\u7F51\u7AD9\u5F81\u6C42\u610F\u89C1\u516C\u793A\u7F51\u9875http://std.samr.gov.cn/gb/gbSuggestionPlan?bId=10003601\uFF0C\u67E5\u8BE2\u9879\u76EE\u4FE1\u606F\u548C\u53CD\u9988\u610F\u89C1\u5EFA\u8BAE\u3002 2026\u5E7410\u670813\u65E5",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_f295f2d0d7754b1cbbb5a0620af93ee0.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u94DC\u5408\u91D1\u9632\u7206\u5DE5\u5177\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B496\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u94DC\u5408\u91D1\u9632\u7206\u5DE5\u5177\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B496\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-16_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u94DC\u5408\u91D1\u9632\u7206\u5DE5\u5177\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B496\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5/original.html",
        hash: "29ca7940f188676a53c2ee865ec29a71cc81207e72f7b15ed87f982d5945280b",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-47e7d9ae",
        title: "\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202618",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-10-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u76F8\u5173\u90E8\u95E8\u3001\u4F01\u4E1A\uFF1A \u6839\u636E\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u6768\u5546\u52A1\u59D4\u89C4\u30142021\u30153\u53F7\uFF09\u548C\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\uFF082026\u7248\uFF09\u300B\u7B49\u6587\u4EF6\u89C4\u5B9A\uFF0C\u6768\u6D66\u533A\u79D1\u6280\u7ECF\u6D4E\u59D4\u7EC4\u7EC7\u5F00\u5C55\u4E862026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u5DE5\u4F5C\uFF0C\u7ECF\u6C47\u603B\u4E13\u5BB6\u8BC4\u5206\u548C\u7EFC\u5408\u8BC4\u4EF7\uFF0C\u5F62\u6210\u6700\u7EC8\u8BC4\u4EF7\u7ED3\u679C\u3002\u73B0\u5C062026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u901A\u77E5\u5982\u4E0B\uFF1A \u8BC4\u4EF7\u4E3A\u4F18\u79C0\u7684\u4F01\u4E1A3\u5BB6\uFF1A\u4E0A\u6D77\u7535\u7AD9\u8F85\u673A\u5382\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u795E\u5FDD\u5B9E\u4E1A\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u590D\u65E6\u901A\u8BAF\u80A1\u4EFD\u6709\u9650\u516C\u53F8\u3002 \u8BC4\u4EF7\u4E3A\u826F\u597D\u7684\u4F01\u4E1A11\u5BB6\uFF1A\u4E0A\u6D77\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/292/5529.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-10-16_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-10-16_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-10-16_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5/original.html",
        hash: "47e7d9aed20e1d4872778bd514aba0388ba492808601c3e88e1716becb36bc0b",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-2951b8a9",
        title: "\u5173\u4E8E\u53D1\u5E032026\u5E74\u7B2C\u4E8C\u6279\u6570\u636E\u9886\u57DF\u56FD\u5BB6\u6807\u51C6\u9700\u6C42\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u6807\u51C6"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-10-15",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5404\u4F4D\u59D4\u5458\u3001\u5404\u5DE5\u4F5C\u7EC4\u3001\u5404\u6210\u5458\u5355\u4F4D\u53CA\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u52A0\u5F3A\u6570\u636E\u9886\u57DF\u56FD\u5BB6\u6807\u51C6\u5728\u56FD\u5BB6\u6570\u636E\u5DE5\u4F5C\u4F53\u7CFB\u7684\u57FA\u7840\u6027\u3001\u89C4\u8303\u6027\u3001\u5F15\u9886\u6027\u4F5C\u7528\uFF0C\u5168\u56FD\u6570\u636E\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\uFF08\u4EE5\u4E0B\u7B80\u79F0\u201C\u5168\u56FD\u6570\u6807\u59D4\u201D\uFF09\u79D8\u4E66\u5904\u6309\u7167\u6025\u7528\u5148\u884C\u3001\u6025\u9700\u5148\u7528\u7684\u539F\u5219\uFF0C\u8C03\u7814\u6570\u636E\u9886\u57DF\u91CD\u70B9\u5DE5\u4F5C\u548C\u6280\u672F\u4EA7\u4E1A\u53D1\u5C55\u9700\u6C42\uFF0C\u7814\u7A76\u5F62\u6210\u4E862026\u5E74\u7B2C\u4E8C\u6279\u6570\u636E\u9886\u57DF\u56FD\u5BB6\u6807\u51C6\u9700\u6C42\u6E05\u5355\u3002\u8BF7\u5404\u5355\u4F4D\u56F4\u7ED5\u62DF\u7814\u5236\u6807\u51C6/\u6280\u672F\u6587\u4EF6\u9700\u6C42\uFF0C\u624E\u5B9E\u505A\u597D\u7533\u62A5\u5DE5\u4F5C\uFF0C\u5E76\u4E8E2026\u5E7410\u670831\u65E5\u524D\uFF0C\u4F7F\u7528\u6210\u5458\u5355\u4F4D\u76F8\u5E94\u5DE5\u4F5C\u7EC4\u8D26\u53F7\u767B\u5F55\u5168\u56FD\u6570\u6807\u59D4\u5B98\u65B9\u7F51\u7AD9\uFF08https:\u2026",
        source_url: "https://www.nda.gov.cn/sjj/zwgk/tzgg/1015/20261015155821338735862_pc.html",
        source_name: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u53D1\u5E032026\u5E74\u7B2C\u4E8C\u6279\u6570\u636E\u9886\u57DF\u56FD\u5BB6\u6807\u51C6\u9700\u6C42\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u53D1\u5E032026\u5E74\u7B2C\u4E8C\u6279\u6570\u636E\u9886\u57DF\u56FD\u5BB6\u6807\u51C6\u9700\u6C42\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u53D1\u5E032026\u5E74\u7B2C\u4E8C\u6279\u6570\u636E\u9886\u57DF\u56FD\u5BB6\u6807\u51C6\u9700\u6C42\u7684\u901A\u77E5/original.html",
        hash: "2951b8a9fc0300ba04c69f3881069a4ada75fd00934dd489a38530fb35e13494",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-00668fbb",
        title: "\u5173\u4E8E\u7B2C\u4E8C\u6279\u4EA7\u4E1A\u8BA1\u91CF\u6210\u679C\u5E93\u5165\u5E93\u6210\u679C\u540D\u5355\u7684\u516C\u793A",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6807\u51C6",
          "\u4EA7\u4E1A"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-10-15",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5173\u4E8E\u7B2C\u4E8C\u6279\u4EA7\u4E1A\u8BA1\u91CF\u6210\u679C\u5E93\u5165\u5E93\u6210\u679C \u540D\u5355\u7684\u516C\u793A \u4E3A\u96C6\u4E2D\u5C55\u73B0\u8FD1\u5E74\u6765\u4EA7\u4E1A\u8BA1\u91CF\u5DE5\u4F5C\u6210\u679C\uFF0C\u52A0\u5F3A\u4EA7\u4E1A\u8BA1\u91CF\u6210\u679C\u5171\u4EAB\u548C\u5E94\u7528\uFF0C\u66F4\u597D\u53D1\u6325\u4EA7\u4E1A\u8BA1\u91CF\u670D\u52A1\u9AD8\u8D28\u91CF\u53D1\u5C55\u7684\u4F5C\u7528\uFF0C \u5E02\u573A\u76D1\u7BA1\u603B\u5C40 \u7EC4\u7EC7\u5F00\u5C55\u4E86 \u201C\u4EA7\u4E1A\u8BA1\u91CF\u6210\u679C\u201D\u5F81\u96C6\u6D3B\u52A8 \u3002\u73B0\u5C06\u62DF\u5165\u9009 \u4EA7\u4E1A\u8BA1\u91CF\u6210\u679C\u5E93\u7684 \u7B2C\u4E8C\u6279 \u4EA7\u4E1A\u8BA1\u91CF\u4F18\u79C0\u6210\u679C\u8FDB\u884C\u516C\u793A\uFF0C\u516C\u793A\u671F\u95F4\uFF0C\u5982\u5BF9\u5165\u9009\u6210\u679C\u6709\u5F02\u8BAE\uFF0C\u516C\u4F17\u53EF\u901A\u8FC7\u4EE5\u4E0B\u65B9\u5F0F\u63D0\u51FA\u53CD\u9988\u610F\u89C1\uFF1A 1. \u516C\u4F17\u53EF\u901A\u8FC7\u7535\u5B50\u90AE\u4EF6\u65B9\u5F0F\u5C06\u610F\u89C1\u53D1\u9001\u81F3\uFF1A jlscyc@samr.gov.cn \uFF0C\u90AE\u4EF6\u4E3B\u9898\u8BF7\u6CE8\u660E\u201C\u7B2C\u4E8C\u6279\u4EA7\u4E1A\u2026",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/jls/art/2026/art_4953d262b8504780a95bcfef1938c921.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5173\u4E8E\u7B2C\u4E8C\u6279\u4EA7\u4E1A\u8BA1\u91CF\u6210\u679C\u5E93\u5165\u5E93\u6210\u679C\u540D\u5355\u7684\u516C\u793A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5173\u4E8E\u7B2C\u4E8C\u6279\u4EA7\u4E1A\u8BA1\u91CF\u6210\u679C\u5E93\u5165\u5E93\u6210\u679C\u540D\u5355\u7684\u516C\u793A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5173\u4E8E\u7B2C\u4E8C\u6279\u4EA7\u4E1A\u8BA1\u91CF\u6210\u679C\u5E93\u5165\u5E93\u6210\u679C\u540D\u5355\u7684\u516C\u793A/original.html",
        hash: "00668fbbfef050b732f2bf1d20ee2c0d9e8709ccb8a2972f2703fceaf7b7f1b4",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-c9ebb8b1",
        title: "\u5173\u4E8E\u5F81\u6C42\u300A\u5DE5\u77FF\u9774\u300B\u7B4915\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-10-15",
        effective_date: "",
        deadline: "2026-11-07",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u7ECF\u7814\u7A76\uFF0C\u73B0\u5BF9\u300A\u5DE5\u77FF\u9774\u300B\u7B4915\u9879\u62DF\u7ACB\u9879\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u516C\u5F00\u5F81\u6C42\u610F\u89C1\uFF0C\u5F81\u6C42\u610F\u89C1\u622A\u6B62\u65F6\u95F4\u4E3A2026\u5E7411\u67087\u65E5\u3002\u8BF7\u767B\u5F55\u6807\u51C6\u6280\u672F\u53F8\u7F51\u7AD9\u5F81\u6C42\u610F\u89C1\u516C\u793A\u7F51\u9875http://std.samr.gov.cn/gb/gbSuggestionPlan?bId=10003588\uFF0C\u67E5\u8BE2\u9879\u76EE\u4FE1\u606F\u548C\u53CD\u9988\u610F\u89C1\u5EFA\u8BAE\u3002 2026\u5E7410\u67088\u65E5",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_2a7fdf5789f042538ba5065e7bad45b1.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u5DE5\u77FF\u9774\u300B\u7B4915\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u5DE5\u77FF\u9774\u300B\u7B4915\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u5DE5\u77FF\u9774\u300B\u7B4915\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5/original.html",
        hash: "c9ebb8b17f4942a758f363eb1b9af44e92ac692b6d91a6bbd72e7cd7952fae4e",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-91ec16cd",
        title: "\u5173\u4E8E\u5F81\u6C42\u300A\u4F4E\u538B\u7535\u89E6\u5934\u901A\u7528\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B4923\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-10-15",
        effective_date: "",
        deadline: "2026-11-08",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u7ECF\u7814\u7A76\uFF0C\u73B0\u5BF9\u300A\u4F4E\u538B\u7535\u89E6\u5934\u901A\u7528\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B4923\u9879\u62DF\u7ACB\u9879\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u516C\u5F00\u5F81\u6C42\u610F\u89C1\uFF0C\u5F81\u6C42\u610F\u89C1\u622A\u6B62\u65F6\u95F4\u4E3A2026\u5E7411\u67088\u65E5\u3002\u8BF7\u767B\u5F55\u6807\u51C6\u6280\u672F\u53F8\u7F51\u7AD9\u5F81\u6C42\u610F\u89C1\u516C\u793A\u7F51\u9875http://std.samr.gov.cn/gb/gbSuggestionPlan?bId=10003591\uFF0C\u67E5\u8BE2\u9879\u76EE\u4FE1\u606F\u548C\u53CD\u9988\u610F\u89C1\u5EFA\u8BAE\u3002 2026\u5E7410\u67089\u65E5",
        source_url: "https://www.sac.gov.cn/xw/tzgg/art/2026/art_748a5375b78748a39683df6e82589da2.html",
        source_name: "\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u4F4E\u538B\u7535\u89E6\u5934\u901A\u7528\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B4923\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u4F4E\u538B\u7535\u89E6\u5934\u901A\u7528\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B4923\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-15_\u56FD\u5BB6\u6807\u51C6\u59D4\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5F81\u6C42\u300A\u4F4E\u538B\u7535\u89E6\u5934\u901A\u7528\u5B89\u5168\u6280\u672F\u89C4\u8303\u300B\u7B4923\u9879\u62DF\u7ACB\u9879\u5F3A\u5236\u6027\u56FD\u5BB6\u6807\u51C6\u9879\u76EE\u610F\u89C1\u7684\u901A\u77E5/original.html",
        hash: "91ec16cd5d5c92cc6b42fef61c690a4f299f9f046c716e390df34a35152cf853",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-3a866618",
        title: "\u5173\u4E8E\u8BA1\u91CF\u652F\u6491\u4EA7\u4E1A\u65B0\u8D28\u751F\u4EA7\u529B\u53D1\u5C552026\u5E74\u5EA6\u91CD\u70B9\u9879\u76EE\u540D\u5355\u7684\u516C\u793A",
        issuer: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6807\u51C6",
          "\u7F51\u4FE1"
        ],
        business_line: [],
        publish_date: "2026-10-12",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5173\u4E8E\u8BA1\u91CF\u652F\u6491\u4EA7\u4E1A\u65B0\u8D28\u751F\u4EA7\u529B\u53D1\u5C55 2026 \u5E74\u5EA6 \u91CD\u70B9\u9879\u76EE \u540D\u5355\u7684\u516C\u793A \u6839\u636E\u300A\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u529E\u516C\u5385 \u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u529E\u516C\u5385\u5173\u4E8E\u5F81\u96C6 2026 \u5E74\u5EA6\u8BA1\u91CF\u652F\u6491\u4EA7\u4E1A\u65B0\u8D28\u751F\u4EA7\u529B\u53D1\u5C55\u9879\u76EE\u7684\u901A\u77E5\u300B\u8981\u6C42\uFF0C\u73B0\u5C06\u62DF\u5165\u9009\u201C\u8BA1\u91CF\u652F\u6491\u4EA7\u4E1A\u65B0\u8D28\u751F\u4EA7\u529B\u53D1\u5C55 2026 \u5E74\u5EA6\u91CD\u70B9\u9879\u76EE\u201D\u540D\u5355\u8FDB\u884C\u516C\u793A\u3002\u516C\u793A\u671F\u95F4\uFF0C\u5982\u5BF9\u5165\u9009\u9879\u76EE\u6709\u5F02\u8BAE\uFF0C\u516C\u4F17\u53EF\u901A\u8FC7\u4EE5\u4E0B\u65B9\u5F0F\u63D0\u51FA\u53CD\u9988\u610F\u89C1\uFF1A 1. \u901A\u8FC7\u7535\u5B50\u90AE\u4EF6\u65B9\u5F0F\u5C06\u610F\u89C1\u53D1\u9001\u81F3\uFF1A jlscyc@samr.gov.cn \uFF0C\u90AE\u4EF6\u4E3B\u9898\u8BF7\u6CE8\u660E\u201C\u8BA1\u91CF\u652F\u6491\u4EA7\u4E1A\u65B0\u8D28\u751F\u4EA7\u2026",
        source_url: "https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/jls/art/2026/art_95f15cb8007c40f180ef97667977506f.html",
        source_name: "\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-12_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5173\u4E8E\u8BA1\u91CF\u652F\u6491\u4EA7\u4E1A\u65B0\u8D28\u751F\u4EA7\u529B\u53D1\u5C552026\u5E74\u5EA6\u91CD\u70B9\u9879\u76EE\u540D\u5355\u7684\u516C\u793A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-12_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5173\u4E8E\u8BA1\u91CF\u652F\u6491\u4EA7\u4E1A\u65B0\u8D28\u751F\u4EA7\u529B\u53D1\u5C552026\u5E74\u5EA6\u91CD\u70B9\u9879\u76EE\u540D\u5355\u7684\u516C\u793A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-12_\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\xB7\u603B\u5C40\u6587\u4EF6_\u5173\u4E8E\u8BA1\u91CF\u652F\u6491\u4EA7\u4E1A\u65B0\u8D28\u751F\u4EA7\u529B\u53D1\u5C552026\u5E74\u5EA6\u91CD\u70B9\u9879\u76EE\u540D\u5355\u7684\u516C\u793A/original.html",
        hash: "3a866618c63693f7d8cdfe6ec0d6f4c7f5ec67e5ca2381d5eaca66f5f21f0348",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-63273145",
        title: "\u5173\u4E8E\u4E3E\u884C2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u53CA\u9881\u5956\u4EEA\u5F0F\u6D3B\u52A8\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "\u56FD\u6570\u653F\u7B56\u30142026\u301518\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-10-09",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u6309\u7167\u300A\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7684\u901A\u77E5\u300B\uFF08\u56FD\u6570\u653F\u7B56\u30142026\u301518\u53F7\uFF09\u548C\u300A\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7684\u901A\u77E5\u300B\u6709\u5173\u5B89\u6392\uFF0C\u5C06\u4E8E10\u670820\u65E5\u201423\u65E5\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u5168\u56FD\u603B\u51B3\u8D5B\uFF09\u7EBF\u4E0B\u7EC8\u8BC4\u53CA\u9881\u5956\u4EEA\u5F0F\u6D3B\u52A8\uFF0C\u73B0\u5C06\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\u3002 \u4E00\u3001\u65F6\u95F4\u5730\u70B9 \uFF08\u4E00\uFF09\u65E5\u7A0B\u5B89\u6392 10\u670819\u65E5\u81F320\u65E5\uFF1A\u53C2\u8D5B\u961F\u4F0D\u62A5\u5230\uFF0C\u5F00\u5C55\u7EBF\u4E0B\u7EC8\u8BC4\u987A\u5E8F\u62BD\u7B7E\u7B49\u3002 \u5176\u4E2D\uFF0C\u53C2\u52A010\u670820\u65E5\u6BD4\u8D5B\u7684\u53C2\u8D5B\u56E2\u961F\uFF0C\u987B\u4E8E19\u65E517:00\u524D\u62A5\u5230\u2026",
        source_url: "https://www.nda.gov.cn/sjj/zwgk/tzgg/1009/20261009165059083009494_pc.html",
        source_name: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-09_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u4E3E\u884C2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u53CA\u9881\u5956\u4EEA\u5F0F\u6D3B\u52A8\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-09_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u4E3E\u884C2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u53CA\u9881\u5956\u4EEA\u5F0F\u6D3B\u52A8\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-10-09_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u4E3E\u884C2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u53CA\u9881\u5956\u4EEA\u5F0F\u6D3B\u52A8\u7684\u901A\u77E5/original.html",
        hash: "6327314521e76b9ecefc1cf7c8c7a8594bcad0b91aa4830a1e44b1a39d4f5b0e",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-6cf35908",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u53D1\u5E03\u300A\u4EBA\u5F62\u673A\u5668\u4EBA\u6570\u636E\u96C6\u7BA1\u7406\u89C4\u8303\u300B\u7B4910\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u6570\u636E"
        ],
        publish_date: "2026-10-09",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u6279\u51C6\u300A\u4EBA\u5F62\u673A\u5668\u4EBA\u6570\u636E\u96C6\u7BA1\u7406\u89C4\u8303\u300B\u7B4910\u9879\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\uFF0C\u73B0\u4E88\u4EE5\u53D1\u5E03\u3002\u6279\u51C6\u53D1\u5E03\u7684\u5730\u65B9\u6807\u51C6\u76EE\u5F55\u8BE6\u89C1\u9644\u4EF6\u3002 \u9644\u4EF6\uFF1A\u6279\u51C6\u53D1\u5E03\u7684\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u76EE\u5F55 \u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 2026\u5E749\u670830\u65E5 \uFF08\u6B64\u4EF6\u516C\u5F00\u53D1\u5E03\uFF09",
        source_url: "https://scjgj.sh.gov.cn/912/20261009/2c984ad6a0c9d61b01a11e32d65e09a0.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-09_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u53D1\u5E03\u300A\u4EBA\u5F62\u673A\u5668\u4EBA\u6570\u636E\u96C6\u7BA1\u7406\u89C4\u8303\u300B\u7B4910\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-09_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u53D1\u5E03\u300A\u4EBA\u5F62\u673A\u5668\u4EBA\u6570\u636E\u96C6\u7BA1\u7406\u89C4\u8303\u300B\u7B4910\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-10-09_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u53D1\u5E03\u300A\u4EBA\u5F62\u673A\u5668\u4EBA\u6570\u636E\u96C6\u7BA1\u7406\u89C4\u8303\u300B\u7B4910\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A/original.html",
        hash: "6cf35908e3b86b95003204b2adabd60d1acf1d7c39eb8421c67251444affce09",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-b4c1c030",
        title: "\u5173\u4E8E\u53D1\u5E03\u300A\u4E0A\u6D77\u5E02\u4E13\u5229\u4F18\u5148\u5BA1\u67E5\u63A8\u8350\u670D\u52A1\u529E\u4E8B\u6307\u5357\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u79D1\u6280\u521B\u65B0",
          "\u4EA7\u4E1A"
        ],
        business_line: [],
        publish_date: "2026-09-22",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u843D\u5B9E\u300A\u4E13\u5229\u4F18\u5148\u5BA1\u67E5\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u56FD\u5BB6\u77E5\u8BC6\u4EA7\u6743\u5C40\u4EE4\u7B2C\u516B\u5341\u4E94\u53F7\uFF09\uFF0C\u6211\u5C40\u5236\u5B9A\u4E86\u300A\u4E0A\u6D77\u5E02\u4E13\u5229\u4F18\u5148\u5BA1\u67E5\u63A8\u8350\u670D\u52A1\u529E\u4E8B\u6307\u5357\u300B\uFF0C\u73B0\u4E88\u53D1\u5E03\u3002 \u7279\u6B64\u901A\u77E5\u3002 \u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40 2026\u5E749\u670820\u65E5 \u4E0A\u6D77\u5E02\u4E13\u5229\u4F18\u5148\u5BA1\u67E5\u63A8\u8350\u670D\u52A1\u529E\u4E8B\u6307\u5357 \u4E3A\u843D\u5B9E\u300A\u4E13\u5229\u4F18\u5148\u5BA1\u67E5\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u56FD\u5BB6\u77E5\u8BC6\u4EA7\u6743\u5C40\u4EE4\u7B2C\u516B\u5341\u4E94\u53F7\uFF0C\u4EE5\u4E0B\u7B80\u79F0\u300A\u529E\u6CD5\u300B\uFF09\uFF0C\u89C4\u8303\u672C\u5E02\u4E13\u5229\u4F18\u5148\u5BA1\u67E5\u63A8\u8350\u5DE5\u4F5C\uFF0C\u52A9\u529B\u4F18\u5316\u8425\u5546\u73AF\u5883\uFF0C\u652F\u6491\u65B0\u8D28\u751F\u4EA7\u529B\u53D1\u5C55\uFF0C\u5236\u5B9A\u672C\u670D\u52A1\u6307\u5357\u3002 \u4E00\u3001\u670D\u52A1\u5BF9\u8C61 \u672C\u5E02\u548C\u5883\u5916\u7B26\u5408\u672C\u6307\u5357\u6761\u4EF6\u7684\u4E13\u5229\u7533\u8BF7\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20260922/1785451d56c7411f8444bb725ae479d1.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-09-22_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u53D1\u5E03\u300A\u4E0A\u6D77\u5E02\u4E13\u5229\u4F18\u5148\u5BA1\u67E5\u63A8\u8350\u670D\u52A1\u529E\u4E8B\u6307\u5357\u300B\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-09-22_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u53D1\u5E03\u300A\u4E0A\u6D77\u5E02\u4E13\u5229\u4F18\u5148\u5BA1\u67E5\u63A8\u8350\u670D\u52A1\u529E\u4E8B\u6307\u5357\u300B\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-09-22_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u53D1\u5E03\u300A\u4E0A\u6D77\u5E02\u4E13\u5229\u4F18\u5148\u5BA1\u67E5\u63A8\u8350\u670D\u52A1\u529E\u4E8B\u6307\u5357\u300B\u7684\u901A\u77E5/original.html",
        hash: "b4c1c0301d5a146a33491c7316bf87fc0d71612eda8a6531c38a52549fe5437e",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-2638dec0",
        title: "\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u5165\u56F4\u9879\u76EE\u540D\u5355\u7684\u516C\u544A",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-09-21",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u6309\u71672026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u5168\u56FD\u603B\u51B3\u8D5B\uFF09\u5DE5\u4F5C\u5B89\u6392\uFF0C9\u670819\u65E5-20\u65E5\uFF0C2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7EC4\u59D4\u4F1A\u7EC4\u7EC7\u5F00\u5C55\u4E86\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0A\u8BC4\u5BA1\u5DE5\u4F5C\uFF0C\u7ECF\u4E13\u5BB6\u8BC4\u5BA1\u8BC4\u8BAE\u3001\u516C\u8BC1\u4EBA\u5458\u516C\u8BC1\u548C\u76F8\u5173\u884C\u4E1A\u7BA1\u7406\u90E8\u95E8\u76D1\u7763\u5458\u89C1\u8BC1\u76D1\u7763\uFF0C\u5F62\u6210\u4E86\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u7B54\u8FA9\u5165\u56F4\u9879\u76EE\u540D\u5355\u3002\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u7B54\u8FA9\u62DF\u4E8E10\u6708\u4E2D\u4E0B\u65EC\u4E3E\u884C\uFF0C\u8BF7\u76F8\u5173\u5355\u4F4D\u53CA\u65F6\u5173\u6CE8\u540E\u7EED\u901A\u77E5\uFF0C\u5E76\u6309\u65F6\u53C2\u52A0\u76F8\u5E94\u8D5B\u9053\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u7B54\u8FA9\u3002 \u7279\u6B64\u516C\u544A\u3002 \u9644\u4EF6\uFF1A2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u2026",
        source_url: "https://www.nda.gov.cn/sjj/zwgk/tzgg/0921/20260921224027777242382_pc.html",
        source_name: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-21_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u5165\u56F4\u9879\u76EE\u540D\u5355\u7684\u516C\u544A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-21_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u5165\u56F4\u9879\u76EE\u540D\u5355\u7684\u516C\u544A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-21_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7EBF\u4E0B\u7EC8\u8BC4\u5165\u56F4\u9879\u76EE\u540D\u5355\u7684\u516C\u544A/original.html",
        hash: "2638dec01da062d25b40ba304bcaa37da4d0e9a1186b177a4d6e737c20fd2fd7",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-68757fc2",
        title: "\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u7B49\u4E94\u90E8\u95E8\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u56FD\u5BB6\u7EFF\u8272\u7B97\u529B\u8BBE\u65BD\u63A8\u8350\u5DE5\u4F5C\u7684\u901A\u77E5",
        issuer: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        doc_number: "\u5DE5\u4FE1\u5385\u8054\u8282\u51FD\u30142026\u3015433\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u7B97\u529B/\u7AEF\u4FA7"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-09-21",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5DE5\u4FE1\u5385\u8054\u8282\u51FD\u30142026\u3015433\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u53CA\u8BA1\u5212\u5355\u5217\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u4E3B\u7BA1\u90E8\u95E8\u3001\u53D1\u5C55\u6539\u9769\u59D4\u3001\u91D1\u878D\u76D1\u7BA1\u90E8\u95E8\u3001\u673A\u5173\u4E8B\u52A1\u7BA1\u7406\u90E8\u95E8\u3001\u80FD\u6E90\u90E8\u95E8\uFF0C\u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u901A\u4FE1\u7BA1\u7406\u5C40\uFF0C\u4E2D\u56FD\u7535\u4FE1\u96C6\u56E2\u6709\u9650\u516C\u53F8\u3001\u4E2D\u56FD\u79FB\u52A8\u901A\u4FE1\u96C6\u56E2\u6709\u9650\u516C\u53F8\u3001\u4E2D\u56FD\u8054\u5408\u7F51\u7EDC\u901A\u4FE1\u96C6\u56E2\u6709\u9650\u516C\u53F8\u3001\u4E2D\u56FD\u5E7F\u64AD\u7535\u89C6\u7F51\u7EDC\u96C6\u56E2\u6709\u9650\u516C\u53F8\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u4E2D\u5171\u4E2D\u592E\u529E\u516C\u5385\u3001\u56FD\u52A1\u9662\u529E\u516C\u5385\u300A\u5173\u4E8E\u66F4\u9AD8\u6C34\u5E73\u66F4\u9AD8\u8D28\u91CF\u505A\u597D\u8282\u80FD\u964D\u78B3\u5DE5\u4F5C\u7684\u610F\u89C1\u300B\uFF0C\u652F\u6301\u53D1\u5C55\u7EFF\u8272\u4F4E\u78B3\u3001\u96C6\u7EA6\u5FAA\u73AF\u7684\u7B97\u529B\u8BBE\u65BD\uFF0C\u52A0\u5FEB\u6570\u5B57\u57FA\u7840\u8BBE\u2026",
        source_url: "https://www.miit.gov.cn/zwgk/zcwj/wjfb/tz/art/2026/art_37e463f44fbd44ed9b0fdf4833c3aacd.html",
        source_name: "\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-21_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u7B49\u4E94\u90E8\u95E8\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u56FD\u5BB6\u7EFF\u8272\u7B97\u529B\u8BBE\u65BD\u63A8\u8350\u5DE5\u4F5C\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-21_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u7B49\u4E94\u90E8\u95E8\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u56FD\u5BB6\u7EFF\u8272\u7B97\u529B\u8BBE\u65BD\u63A8\u8350\u5DE5\u4F5C\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-21_\u5DE5\u4FE1\u90E8\xB7\u653F\u7B56\u6587\u4EF6\u901A\u77E5_\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u90E8\u7B49\u4E94\u90E8\u95E8\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u56FD\u5BB6\u7EFF\u8272\u7B97\u529B\u8BBE\u65BD\u63A8\u8350\u5DE5\u4F5C\u7684\u901A\u77E5/original.html",
        hash: "68757fc28acdd42e3ee47c57723be054b265a3d9018cfaba31584e70b79358ea",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-401bb4a3",
        title: "\u5173\u4E8E\u516C\u5E03\u6768\u6D66\u533A\u79D1\u6280\u6210\u679C\u8F6C\u5316\u4E13\u4E1A\u5316\u670D\u52A1\u5E73\u53F0\u8BA4\u5B9A\u53CA2025\u5E74\u5EA6\u7EE9\u6548\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202616",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-09-11",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u76F8\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u6768\u6D66\u533A\u589E\u5F3A\u79D1\u6280\u521B\u65B0\u7B56\u6E90\u80FD\u529B\u652F\u6491\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\u7684\u82E5\u5E72\u653F\u7B56\u63AA\u65BD\u300B\uFF08\u6768\u5E9C\u53D1\u30142024\u30151\u53F7\uFF09\uFF0C\u6211\u59D4\u7EC4\u7EC7\u5F00\u5C55\u4E86\u79D1\u6280\u6210\u679C\u8F6C\u5316\u4E13\u4E1A\u5316\u670D\u52A1\u5E73\u53F0\u8BA4\u5B9A\u53CA2025\u5E74\u5EA6\u7EE9\u6548\u8BC4\u4EF7\u5DE5\u4F5C\u3002\u7ECF\u5355\u4F4D\u81EA\u4E3B\u7533\u62A5\u3001\u4E13\u5BB6\u8BC4\u5BA1\u7B49\u7A0B\u5E8F\uFF0C\u73B0\u8BA4\u5B9A\u4E0A\u6D77\u7406\u5DE5\u79D1\u6280\u56ED\u6709\u9650\u516C\u53F8\u8FD0\u8425\u7684\u201C\u4E0A\u7406\u5DE5\u9AD8\u7AEF\u88C5\u5907\u6982\u5FF5\u9A8C\u8BC1\u5E73\u53F0\u201D\u3001\u4E0A\u6D77\u7535\u529B\u79D1\u6280\u56ED\u80A1\u4EFD\u6709\u9650\u516C\u53F8\u8FD0\u8425\u7684\u201C\u4E0A\u6D77\u7535\u529B\u5927\u5B66\u56FD\u5BB6\u5927\u5B66\u79D1\u6280\u56ED\u4E13\u4E1A\u5316\u6280\u672F\u8F6C\u79FB\u670D\u52A1\u5E73\u53F0\u201D\u3001\u4E0A\u6D77\u79D1\u4F51\u4F01\u4E1A\u53D1\u5C55\u6709\u9650\u516C\u53F8\u8FD0\u8425\u7684\u201C\u4E0A\u6D77\u6768\u6D66\u6570\u5B57\u533B\u7597\u6982\u5FF5\u9A8C\u8BC1\u4E2D\u5FC3\u201D\u3001\u4E0A\u6D77\u4E1C\u90E8\u79D1\u6280\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/254/4825.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-09-11_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E03\u6768\u6D66\u533A\u79D1\u6280\u6210\u679C\u8F6C\u5316\u4E13\u4E1A\u5316\u670D\u52A1\u5E73\u53F0\u8BA4\u5B9A\u53CA2025\u5E74\u5EA6\u7EE9\u6548\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-09-11_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E03\u6768\u6D66\u533A\u79D1\u6280\u6210\u679C\u8F6C\u5316\u4E13\u4E1A\u5316\u670D\u52A1\u5E73\u53F0\u8BA4\u5B9A\u53CA2025\u5E74\u5EA6\u7EE9\u6548\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-09-11_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E03\u6768\u6D66\u533A\u79D1\u6280\u6210\u679C\u8F6C\u5316\u4E13\u4E1A\u5316\u670D\u52A1\u5E73\u53F0\u8BA4\u5B9A\u53CA2025\u5E74\u5EA6\u7EE9\u6548\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5/original.html",
        hash: "401bb4a34799e97e733151f537b35123971f41208cc91933a8787971fb5aa18b",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-02574d66",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u5E9F\u6B62\u300A\u7F8E\u53D1\u7F8E\u5BB9\u884C\u4E1A\u7ECF\u8425\u548C\u7BA1\u7406\u6280\u672F\u89C4\u8303\u300B\u7B498\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "\u5E02\u76D1\u6807\u521B\u51FD\u30142025\u3015712\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-09-11",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u4E2D\u5171\u4E2D\u592E \u56FD\u52A1\u9662\u5173\u4E8E\u52A0\u5FEB\u5EFA\u8BBE\u5168\u56FD\u7EDF\u4E00\u5927\u5E02\u573A\u7684\u610F\u89C1\u300B\u7CBE\u795E\uFF0C\u4F9D\u636E\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u6807\u51C6\u5316\u6CD5\u300B\u300A\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u529E\u516C\u5385\u5173\u4E8E\u5168\u9762\u5F00\u5C55\u5730\u65B9\u6807\u51C6\u6E05\u7406\u5DE5\u4F5C\u7684\u901A\u77E5\u300B\uFF08\u5E02\u76D1\u6807\u521B\u51FD\u30142025\u3015712\u53F7\uFF09\u8981\u6C42\uFF0C\u7ECF\u5F81\u6C42\u6709\u5173\u884C\u653F\u7BA1\u7406\u90E8\u95E8\u610F\u89C1\uFF0C\u73B0\u51B3\u5B9A\u5E9F\u6B62\u300A\u7F8E\u53D1\u7F8E\u5BB9\u884C\u4E1A\u7ECF\u8425\u548C\u7BA1\u7406\u6280\u672F\u89C4\u8303\u300B\u7B498\u9879\u5730\u65B9\u6807\u51C6\u3002\u5E9F\u6B62\u76EE\u5F55\u8BE6\u89C1\u9644\u4EF6\u3002 \u9644\u4EF6\uFF1A\u5E9F\u6B62\u7684\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u76EE\u5F55 \u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 2026\u5E749\u670810\u65E5",
        source_url: "https://scjgj.sh.gov.cn/912/20260911/2c984ad6a0863d9d01a08e2c2ff16b12.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-09-11_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u5E9F\u6B62\u300A\u7F8E\u53D1\u7F8E\u5BB9\u884C\u4E1A\u7ECF\u8425\u548C\u7BA1\u7406\u6280\u672F\u89C4\u8303\u300B\u7B498\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-09-11_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u5E9F\u6B62\u300A\u7F8E\u53D1\u7F8E\u5BB9\u884C\u4E1A\u7ECF\u8425\u548C\u7BA1\u7406\u6280\u672F\u89C4\u8303\u300B\u7B498\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-09-11_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u5E9F\u6B62\u300A\u7F8E\u53D1\u7F8E\u5BB9\u884C\u4E1A\u7ECF\u8425\u548C\u7BA1\u7406\u6280\u672F\u89C4\u8303\u300B\u7B498\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A/original.html",
        hash: "02574d66b15bff11b5620547cb7b832c9e0ffc1ec84ec9fa1c00338abc531e70",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-b8aa1496",
        title: "\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A52026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u6807\u51C6"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-09-10",
        effective_date: "",
        deadline: "2026-09-24",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u843D\u5B9E\u300A\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u5173\u4E8E\u63A8\u52A8\u77E5\u8BC6\u4EA7\u6743\u670D\u52A1\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u548C\u300A\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\u300B\uFF0C\u63A8\u52A8\u672C\u5E02\u4E13\u5229\u4EE3\u7406\u884C\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C\u652F\u6301\u4E13\u5229\u4EE3\u7406\u673A\u6784\u505A\u4F18\u505A\u5F3A\u77E5\u8BC6\u4EA7\u6743\u670D\u52A1\uFF0C\u63D0\u5347\u77E5\u8BC6\u4EA7\u6743\u670D\u52A1\u4E1A\u4E13\u4E1A\u5316\u3001\u667A\u80FD\u5316\u3001\u56FD\u9645\u5316\u6C34\u5E73\uFF0C\u73B0\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u3002\u5177\u4F53\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u652F\u6301\u65B9\u5411\u548C\u7533\u62A5\u6761\u4EF6 \u7533\u62A5\u5355\u4F4D\u5E94\u7B26\u54082026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u7533\u62A5\u6307\u5357\uFF08\u8BE6\u89C1\u9644\u4EF61\uFF09\u7684\u652F\u6301\u65B9\u5411\u548C\u7533\u62A5\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20260909/cf288af2fa7b4adfa1c23dd8121d8f54.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-09-10_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A52026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-09-10_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A52026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-09-10_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u7EC4\u7EC7\u7533\u62A52026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u4E13\u5229\u4EE3\u7406\u673A\u6784\u9AD8\u8D28\u91CF\u53D1\u5C55\u9879\u76EE\u7684\u901A\u77E5/original.html",
        hash: "b8aa1496e502fef935c0a377e01c03fe93446d241aeca02e9e395cf10d3eb3e9",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-d1410ab7",
        title: "\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u9879\u76EE\u540D\u5355\u7684\u516C\u793A",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-09-08",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u6309\u7167\u300A\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7684\u901A\u77E5\u300B\u6709\u5173\u5B89\u6392\uFF0C\u7ECF\u5404\u5730\u6570\u636E\u7BA1\u7406\u90E8\u95E8\u53CA\u76F8\u5173\u5355\u4F4D\u63A8\u8350\uFF0C\u5927\u8D5B\u7EC4\u59D4\u4F1A\u79D8\u4E66\u5904\u590D\u6838\uFF0C\u73B0\u5C062026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u9879\u76EE\u540D\u5355\u4E88\u4EE5\u516C\u793A\u3002\u5982\u6709\u5F02\u8BAE\uFF0C\u8BF7\u5B9E\u540D\u53CD\u9988\u81F32026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7EC4\u59D4\u4F1A\u79D8\u4E66\u5904\uFF0C\u5E76\u63D0\u4F9B\u76F8\u5E94\u7684\u4F50\u8BC1\u6750\u6599\u548C\u8054\u7CFB\u65B9\u5F0F\u3002 \u9644\u4EF6\uFF1A2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u9879\u76EE\u540D\u5355 \u8054\u7CFB\u65B9\u5F0F\uFF1A010-89062282 \u90AE\u7BB1\uFF1Asjys2026@163.com 2026\u5E74 \u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7EC4\u59D4\u4F1A\u2026",
        source_url: "https://www.nda.gov.cn/sjj/zwgk/tzgg/0908/20260908100505532102751_pc.html",
        source_name: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-08_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u9879\u76EE\u540D\u5355\u7684\u516C\u793A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-08_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u9879\u76EE\u540D\u5355\u7684\u516C\u793A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-08_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u9879\u76EE\u540D\u5355\u7684\u516C\u793A/original.html",
        hash: "d1410ab7d188d66abaf0f1105f1f47d26a640ae2c449215ebf39cd315996cf44",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-b32750f0",
        title: "\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "\u56FD\u6570\u653F\u7B56\u30142026\u301518\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-09-08",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u6309\u7167\u300A\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7684\u901A\u77E5\u300B\uFF08\u56FD\u6570\u653F\u7B56\u30142026\u301518\u53F7\uFF09\u8981\u6C42\uFF0C\u4E3A\u9AD8\u8D28\u91CF\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\uFF0C\u73B0\u5C31\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\u3002 \u4E00\u3001\u6750\u6599\u63D0\u4EA4 \uFF08\u4E00\uFF09\u7EBF\u4E0A\u63D0\u4EA4 1.\u63D0\u4EA4\u65F6\u95F4\u8981\u6C42 \u8BF7\u5168\u56FD\u603B\u51B3\u8D5B\u53C2\u8D5B\u9879\u76EE\u7533\u62A5\u4E3B\u4F53\u4E8E2026\u5E749\u670811\u65E5\u201416\u65E5\u671F\u95F4\u767B\u5F55\u603B\u51B3\u8D5B\u7CFB\u7EDF\uFF08https://dataelementx.cn\uFF09\uFF0C\u8FDB\u5165\u201C\u8D5B\u4E8B\u5165\u53E3\u201D\u680F\u76EE\uFF0C\u70B9\u51FB\u201C\u5168\u56FD\u603B\u51B3\u8D5B\uFF0D\u7ACB\u5373\u8FDB\u5165\u201D\u540E\u5B8C\u6210\u7EBF\u4E0A\u8D44\u6599\u586B\u62A5\uFF0C\u63D0\u4EA4\u540E\u4E0D\u80FD\u66F4\u6539\uFF0C\u5E76\u5BF9\u586B\u62A5\u5185\u5BB9\u771F\u5B9E\u2026",
        source_url: "https://www.nda.gov.cn/sjj/zwgk/tzgg/0908/20260908100236590767189_pc.html",
        source_name: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-08_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-08_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-08_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u7684\u901A\u77E5/original.html",
        hash: "b32750f0bd91c4756aff55efa520ad17a2a08fc44a46475f2c944d136e500629",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-ddb1b474",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u6279\u51C6\u4E0A\u6D77\u5E02\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u53CA\u5E94\u7528\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u6362\u5C4A\u7684\u516C\u544A",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-09-08",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u6279\u51C6\u4E0A\u6D77\u5E02\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u53CA\u5E94\u7528\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u6362\u5C4A\uFF0C\u73B0\u4E88\u4EE5\u516C\u544A\u3002\u7B2C\u4E8C\u5C4A\u4E0A\u6D77\u5E02\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u53CA\u5E94\u7528\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u7EC4\u6210\u65B9\u6848\u8BE6\u89C1\u9644\u4EF6\u3002 \u9644\u4EF6\uFF1A\u7B2C\u4E8C\u5C4A\u4E0A\u6D77\u5E02\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u53CA\u5E94\u7528\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u7EC4\u6210\u65B9\u6848 \u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 2026\u5E749\u67083\u65E5",
        source_url: "https://scjgj.sh.gov.cn/912/20260908/2c984a72a0653f7301a07f0370f73b7c.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-09-08_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u6279\u51C6\u4E0A\u6D77\u5E02\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u53CA\u5E94\u7528\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u6362\u5C4A\u7684\u516C\u544A",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-09-08_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u6279\u51C6\u4E0A\u6D77\u5E02\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u53CA\u5E94\u7528\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u6362\u5C4A\u7684\u516C\u544A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-09-08_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u6279\u51C6\u4E0A\u6D77\u5E02\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u53CA\u5E94\u7528\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u6362\u5C4A\u7684\u516C\u544A/original.html",
        hash: "ddb1b474bf83be3a8b23949413a4430d5587ba3466218daf9abeb43ca8f0cfb2",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-213c4c58",
        title: "\u5173\u4E8E\u5177\u67092026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u63A8\u8350\u8D44\u683C\u7684\u7B2C\u4E09\u65B9\u8D5B\u4E8B\u590D\u5BA1\u7ED3\u679C\u7684\u516C\u544A",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u7F51\u4FE1"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-09-04",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "2026\u5E744\u6708\uFF0C\u56FD\u5BB6\u6570\u636E\u5C40\u4F1A\u540C\u4E2D\u592E\u7F51\u4FE1\u529E\u7B4919\u90E8\u95E8\u5370\u53D1\u4E86\u300A\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7684\u901A\u77E5\u300B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u300A\u901A\u77E5\u300B\uFF09\u3002\u6309\u7167\u300A\u901A\u77E5\u300B\u4E2D\u201C\u884C\u4E1A\u6027\u8D5B\u4E8B\u7684\u4E3B\u9898\u5E94\u5951\u5408\u603B\u51B3\u8D5B17\u4E2A\u8D5B\u9053\u4E2D\u7684\u4E00\u4E2A\u6216\u591A\u4E2A\uFF0C\u53C2\u8D5B\u9879\u76EE\u5E94\u4E0D\u5C11\u4E8E200\u4E2A\u201D\u7B49\u76F8\u5173\u8981\u6C42\uFF0C\u7ECF\u590D\u6838\uFF0C\u73B0\u5C06\u5177\u67092026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u63A8\u8350\u8D44\u683C\u7684\u7B2C\u4E09\u65B9\u8D5B\u4E8B\u590D\u5BA1\u7ED3\u679C\u516C\u544A\u5982\u4E0B\u3002 \u8BF7\u5404\u5355\u4F4D\u6309\u8981\u6C42\u53CA\u65F6\u62A5\u9001\u4E0D\u8D85\u8FC72\u4E2A\u63A8\u8350\u9879\u76EE\u3002 \u7279\u6B64\u516C\u544A\u3002 2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7EC4\u59D4\u4F1A\u79D8\u4E66\u5904 2026\u5E749\u67084\u2026",
        source_url: "https://www.nda.gov.cn/sjj/zwgk/tzgg/0904/20260904211145394452704_pc.html",
        source_name: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-04_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5177\u67092026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u63A8\u8350\u8D44\u683C\u7684\u7B2C\u4E09\u65B9\u8D5B\u4E8B\u590D\u5BA1\u7ED3\u679C\u7684\u516C\u544A",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-04_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5177\u67092026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u63A8\u8350\u8D44\u683C\u7684\u7B2C\u4E09\u65B9\u8D5B\u4E8B\u590D\u5BA1\u7ED3\u679C\u7684\u516C\u544A/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-09-04_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u5173\u4E8E\u5177\u67092026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u5168\u56FD\u603B\u51B3\u8D5B\u63A8\u8350\u8D44\u683C\u7684\u7B2C\u4E09\u65B9\u8D5B\u4E8B\u590D\u5BA1\u7ED3\u679C\u7684\u516C\u544A/original.html",
        hash: "213c4c58849aea9bb78551df22043d54cc5c31153b42182caf4e0c8a875d05a4",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-6592982e",
        title: "\u5173\u4E8E\u7533\u8BF72026\u5E74\u5EA6\u6768\u6D66\u533A\u201C\u53CC\u65B0\u5238\u201D\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202615",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u7F51\u4FE1",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-09-04",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u76F8\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u6768\u6D66\u533A\u79D1\u6280\u4F01\u4E1A\u521B\u65B0\u987E\u95EE\u5236\u5EA6\u5B9E\u65BD\u65B9\u6848\uFF08\u8BD5\u884C\uFF09\u300B\uFF08\u6768\u79D1\u7ECF\u30142026\u30154\u53F7\uFF09\u6709\u5173\u8981\u6C42\uFF0C\u73B0\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u6768\u6D66\u533A\u201C\u53CC\u65B0\u5238\u201D\u7533\u8BF7\u5DE5\u4F5C\uFF0C\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u7533\u8BF7\u6761\u4EF6 1.\u5DF2\u7533\u8BF72026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u79D1\u6280\u521B\u65B0\u5238\u5E76\u4F7F\u7528\u521B\u65B0\u5238\u5151\u4ED8\uFF0C\u4E14\u5E02\u7EA7\u5151\u4ED8\u91D1\u989D\u4E0D\u8DB3\u5408\u540C\u5B9E\u9645\u4ED8\u6B3E\u603B\u989D50%\u7684\u670D\u52A1\u9879\u76EE\u3002 2.\u672A\u7533\u8BF72026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u79D1\u6280\u521B\u65B0\u5238\uFF0C\u4F46\u7B26\u5408\u201C\u2018\u6768\u6570\u6D66\u2019\u65B0\u8D28\u79C0\u5E26\u7279\u8272\u4E13\u4E1A\u5316\u670D\u52A1\u201D\u533A\u7EA7\u7C7B\u76EE\uFF08\u5373\u6768\u6D66\u533AH\u7C7B\u533A\u7EA7\u7C7B\u76EE\u89C1\u9644\u4EF61\uFF09\u8981\u6C42\uFF0C\u5E76\u7B7E\u8BA2\u76F8\u5173\u6280\u672F\u5408\u540C\uFF08\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/250/4671.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-09-04_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u7533\u8BF72026\u5E74\u5EA6\u6768\u6D66\u533A\u201C\u53CC\u65B0\u5238\u201D\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-09-04_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u7533\u8BF72026\u5E74\u5EA6\u6768\u6D66\u533A\u201C\u53CC\u65B0\u5238\u201D\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-09-04_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u7533\u8BF72026\u5E74\u5EA6\u6768\u6D66\u533A\u201C\u53CC\u65B0\u5238\u201D\u7684\u901A\u77E5/original.html",
        hash: "6592982e8f5a9847bca2d5ce7c64c9699002aaea47c89499e8652ef4440e1046",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-13a19d75",
        title: "\u5173\u4E8E\u5F00\u5C552026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u9274\u5B9A\u673A\u6784\u540D\u5F55\u5E93\u5165\u5E93\u5DE5\u4F5C\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "\u6CAA\u77E5\u5C40\u89C4\u30142026\u30151\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u7EFC\u5408"
        ],
        business_line: [],
        publish_date: "2026-09-01",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u8FDB\u4E00\u6B65\u5B8C\u5584\u77E5\u8BC6\u4EA7\u6743\u9274\u5B9A\u5DE5\u4F5C\u4F53\u7CFB\uFF0C\u4FC3\u8FDB\u77E5\u8BC6\u4EA7\u6743\u9274\u5B9A\u673A\u6784\u4E13\u4E1A\u5316\u548C\u89C4\u8303\u5316\u53D1\u5C55\uFF0C\u6839\u636E\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u3001\u5E02\u9AD8\u7EA7\u4EBA\u6C11\u6CD5\u9662\u3001\u5E02\u4EBA\u6C11\u68C0\u5BDF\u9662\u3001\u5E02\u516C\u5B89\u5C40\u3001\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u3001\u5E02\u7248\u6743\u5C40\u8054\u5408\u5370\u53D1\u7684\u300A\u5173\u4E8E\u52A0\u5F3A\u672C\u5E02\u77E5\u8BC6\u4EA7\u6743\u9274\u5B9A\u5DE5\u4F5C\u7684\u5B9E\u65BD\u529E\u6CD5\u300B\uFF08\u6CAA\u77E5\u5C40\u89C4\u30142026\u30151\u53F7\uFF0C\u4EE5\u4E0B\u7B80\u79F0\u300A\u5B9E\u65BD\u529E\u6CD5\u300B\uFF09\uFF0C\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u62DF\u7275\u5934\u5F00\u5C552026\u5E74\u9274\u5B9A\u673A\u6784\u540D\u5F55\u5E93\u5165\u5E93\u5DE5\u4F5C\u3002\u73B0\u5C31\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u7533\u8BF7\u5BF9\u8C61 \u7533\u8BF7\u5BF9\u8C61\u987B\u4E3A\u80FD\u591F\u5BF9\u4E13\u5229\u3001\u5546\u6807\u3001\u7248\u6743\u3001\u5730\u7406\u6807\u5FD7\u3001\u5546\u4E1A\u79D8\u5BC6\u3001\u96C6\u6210\u7535\u8DEF\u5E03\u56FE\u8BBE\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20260901/96999979e6514450b82c4d76bc8c2137.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-09-01_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u5F00\u5C552026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u9274\u5B9A\u673A\u6784\u540D\u5F55\u5E93\u5165\u5E93\u5DE5\u4F5C\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-09-01_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u5F00\u5C552026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u9274\u5B9A\u673A\u6784\u540D\u5F55\u5E93\u5165\u5E93\u5DE5\u4F5C\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-09-01_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u5F00\u5C552026\u5E74\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u9274\u5B9A\u673A\u6784\u540D\u5F55\u5E93\u5165\u5E93\u5DE5\u4F5C\u7684\u901A\u77E5/original.html",
        hash: "13a19d7565a16846a4f4f3c3291743f6dbdeb9bec0a0731f5978d25d6047ace7",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-0e917c2e",
        title: "\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202614",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-08-31",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u5B9E\u65BD\u529E\u6CD5\u300B\uFF08\u6768\u79D1\u89C4\u30142022\u30151\u53F7\uFF09\u7684\u8981\u6C42\uFF0C\u7ECF\u81EA\u4E3B\u7533\u62A5\u3001\u9A8C\u6536\u8BC4\u4F30\uFF0C2024\u5E74\u7ACB\u9879\u768429\u5BB6\u533A\u79D1\u6280\u5C0F\u5DE8\u4EBA\u3001\u79D1\u6280\u5C0F\u5DE8\u4EBA\u57F9\u80B2\u4F01\u4E1A\u4E2D\u201C\u4E0A\u6D77\u4E50\u6625\u91CD\u5DE5\u673A\u7535\u8BBE\u5907\u6709\u9650\u516C\u53F8\u201D\u7B498\u5BB6\u4F01\u4E1A\u9A8C\u6536\u7ED3\u679C\u4E3A\u201C\u4F18\u826F\u201D,\u201C\u4E0A\u6D77\u79D1\u5F97\u5A01\u8239\u8236\u6280\u672F\u5DE5\u7A0B\u6709\u9650\u516C\u53F8\u201D\u7B4913\u5BB6\u4F01\u4E1A\u9A8C\u6536\u7ED3\u679C\u4E3A\u201C\u5408\u683C\u201D,8\u5BB6\u4F01\u4E1A\u9A8C\u6536\u7ED3\u679C\u4E3A\u201C\u672A\u901A\u8FC7\u201D\u3002\u73B0\u5C06\u5408\u683C\u53CA\u4EE5\u4E0A\u4F01\u4E1A\u540D\u5355\u4E88\u4EE5\u516C\u5E03\u3002 \u7279\u6B64\u901A\u77E5\u3002 \u9644\u4EF6\uFF1A2026\u5E74\u5EA6\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C \u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u79D1\u6280\u548C\u7ECF\u6D4E\u59D4\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/243/4439.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-08-31_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-08-31_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-08-31_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C\u7684\u901A\u77E5/original.html",
        hash: "0e917c2ec7e4ff4b9ce8eddf34846517c7dd65d6e686f307330b4c9cd8317a96",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-566a6b41",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u4E0B\u8FBE2026\u5E74\u5EA6\u7B2C\u4E09\u6279\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-08-27",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u7BA1\u7406\u529E\u6CD5\u300B\uFF082018\u5E74\u5E02\u653F\u5E9C\u4EE4\u7B2C8\u53F7\uFF09\u7B2C\u5341\u56DB\u6761\u5FEB\u901F\u7ACB\u9879\u7684\u89C4\u5B9A\uFF0C\u7ECF\u4E0A\u6D77\u5E02\u751F\u6001\u73AF\u5883\u5C40\u63D0\u51FA\uFF0C\u73B0\u4E0B\u8FBE2026\u5E74\u5EA6\u7B2C\u4E09\u6279\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\uFF08\u89C1\u9644\u4EF6\uFF09\uFF0C\u5171\u8BA11\u9879\uFF0C\u4E3A\u5F3A\u5236\u6027\u6807\u51C6\u3002 \u8BF7\u6309\u7167\u300A\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u7BA1\u7406\u529E\u6CD5\u300B\u53CA\u6807\u51C6\u5236\u4FEE\u8BA2\u7A0B\u5E8F\u89C4\u5B9A\uFF0C\u6309\u8BA1\u5212\u5B8C\u6210\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u4EFB\u52A1\uFF0C\u5E76\u5C06\u5404\u9636\u6BB5\u5DE5\u4F5C\u8BA1\u5212\u53CA\u8FDB\u5C55\u60C5\u51B5\u53CA\u65F6\u53CD\u9988\u5E02\u5E02\u573A\u76D1\u7BA1\u5C40\u3002 \u9644\u4EF6\uFF1A2026\u5E74\u5EA6\u7B2C\u4E09\u6279\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212 \u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 2026\u5E748\u2026",
        source_url: "https://scjgj.sh.gov.cn/912/20260827/2c984ad6a00f69ea01a041fdaf3a1962.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-08-27_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u4E0B\u8FBE2026\u5E74\u5EA6\u7B2C\u4E09\u6279\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-08-27_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u4E0B\u8FBE2026\u5E74\u5EA6\u7B2C\u4E09\u6279\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-08-27_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u4E0B\u8FBE2026\u5E74\u5EA6\u7B2C\u4E09\u6279\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5/original.html",
        hash: "566a6b4111f8df397ec75c2cedc056f7718ca0b5548a287fa2fcd8113f2a2e81",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-8b30086f",
        title: "2026\u5E74\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u540D\u5355\u516C\u793A",
        issuer: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u7B97\u529B/\u7AEF\u4FA7"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-08-25",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u6839\u636E\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u3001\u4E0A\u6D77\u5E02\u901A\u4FE1\u7BA1\u7406\u5C40\u300A\u5173\u4E8E\u5F81\u96C6\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u7684\u901A\u77E5\u300B\uFF0C\u7ECF\u4E13\u5BB6\u8BC4\u5BA1\uFF0C\u786E\u5B9A\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u540D\u535538\u5BB6\uFF0C\u5176\u4E2D\u7B97\u529B\u4F9B\u7ED9\u65B912\u5BB6\uFF0C\u7B97\u529B\u5E94\u7528\u65B918\u5BB6\uFF0C\u5E73\u53F0\u5171\u5EFA\u65B98\u5BB6\uFF0C\u73B0\u4E88\u4EE5\u516C\u5E03\uFF0C\u8BE6\u7EC6\u540D\u5355\u89C1\u9644\u4EF6\u3002 \u516C\u793A\u65E5\u671F\uFF1A2026\u5E748\u670825\u65E5\u81F32026\u5E749\u67081\u65E5 \u8054\u7CFB\u7535\u8BDD\uFF1A021-23118421 \u9644\u4EF6\uFF1A2026\u5E74\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u4F01\u4E1A\u540D\u5355 \u4E0A\u6D77\u5E02\u6570\u636E\u5C40 \u4E0A\u6D77\u5E02\u901A\u4FE1\u7BA1\u7406\u5C40 2026\u5E748\u670825\u65E5 \u76F8\u5173\u9644\u4EF6: 2026\u5E74\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u2026",
        source_url: "https://sdb.sh.gov.cn/gsgg/20260825/cd1a719b889b4d8584e6cb2d5d0fbbc4.html",
        source_name: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-08-25_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_2026\u5E74\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u540D\u5355\u516C\u793A",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-08-25_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_2026\u5E74\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u540D\u5355\u516C\u793A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-08-25_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_2026\u5E74\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u540D\u5355\u516C\u793A/original.html",
        hash: "8b30086f8e0a906111959a8a9f546e5ab0ecd84407bc8616a74948d306f36df6",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-52ca99ac",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u77F3\u6CB9\u5929\u7136\u6C14\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151055\u53F7)",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u7684\u901A\u77E5\u53D1\u6539\u80FD\u6E90\u30142026\u30151055\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u89C4\u5212",
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-08-17",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4 \u56FD\u5BB6\u80FD\u6E90\u5C40\u5173\u4E8E\u5370\u53D1 \u300A\u77F3\u6CB9\u5929\u7136\u6C14\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5 \u53D1\u6539\u80FD\u6E90\u30142026\u30151055\u53F7 \u5404\u7701\uFF08\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\uFF09\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u53D1\u5C55\u6539\u9769\u59D4\u3001\u80FD\u6E90\u5C40\uFF0C\u4E2D\u56FD\u77F3\u6CB9\u5929\u7136\u6C14\u96C6\u56E2\u6709\u9650\u516C\u53F8\u3001\u4E2D\u56FD\u77F3\u6CB9\u5316\u5DE5\u96C6\u56E2\u6709\u9650\u516C\u53F8\u3001\u4E2D\u56FD\u6D77\u6D0B\u77F3\u6CB9\u96C6\u56E2\u6709\u9650\u516C\u53F8\u3001\u56FD\u5BB6\u77F3\u6CB9\u5929\u7136\u6C14\u7BA1\u7F51\u96C6\u56E2\u6709\u9650\u516C\u53F8\uFF1A \u4F9D\u636E\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\u89C4\u5212\u7EB2\u8981\u300B\u548C\u300A\u65B0\u578B\u80FD\u6E90\u4F53\u7CFB\u5EFA\u8BBE\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u603B\u4F53\u8981\u6C42\uFF0C\u4E3A\u52A0\u5FEB\u63A8\u8FDB\u77F3\u6CB9\u5929\u7136\u6C14\u884C\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\u548C\u9AD8\u6C34\u5E73\u5B89\u5168\uFF0C\u6211\u4EEC\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/zcfb/tz/202608/t20260817_1407041.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-17_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u77F3\u6CB9\u5929\u7136\u6C14\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151055\u53F7)",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-17_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u77F3\u6CB9\u5929\u7136\u6C14\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151055\u53F7)/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-17_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u77F3\u6CB9\u5929\u7136\u6C14\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151055\u53F7)/original.html",
        hash: "52ca99ac089333b3736c0d740b0b606b6e935bf19c4a62a4e05fd96223d27ff4",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-75579a20",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u63A8\u8FDB\u91CF\u5B50\u8BA1\u7B97\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "\u5F90\u79D1\u59D4202616",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u7B97\u529B/\u7AEF\u4FA7"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-08-14",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u63A8\u8FDB\u91CF\u5B50\u8BA1\u7B97\u4EA7\u4E1A\u53D1\u5C55\u7684 \u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5 \u533A\u5404\u6709\u5173\u59D4\u3001\u529E\u3001\u5C40\uFF0C\u5404\u8857\u9053\u3001\u534E\u6CFE\u9547\uFF0C\u6709\u5173\u5355\u4F4D\uFF1A \u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u63A8\u8FDB\u91CF\u5B50\u8BA1\u7B97\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u5DF2\u7ECF\u533A\u653F\u5E9C\u540C\u610F\uFF0C\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u8BA4\u771F\u6309\u7167\u6267\u884C\u3002 \u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A 2026 \u5E748\u670814\u65E5 \u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u63A8\u8FDB\u91CF\u5B50\u8BA1\u7B97\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD \u4E3A\u52A0\u5FEB\u63A8\u8FDB\u4E0A\u6D77\u5E02\u91CF\u5B50\u8BA1\u7B97\u672A\u6765\u4EA7\u4E1A\u57F9\u80B2\u533A\u5EFA\u8BBE\uFF0C\u63A8\u52A8\u91CF\u5B50\u8BA1\u7B97\u4E0E\u4EBA\u5DE5\u667A\u80FD\u6280\u672F\u878D\u5408\u53D1\u5C55\uFF0C\u57F9\u80B2\u521B\u65B0\u7B56\u6E90\u80FD\u529B\u7A81\u51FA\u3001\u8F90\u5C04\u5E26\u52A8\u6027\u5F3A\u7684\u91CF\u5B50\u8BA1\u7B97\u672A\u6765\u4EA7\u4E1A\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c069a97abda01a055810f803ac1.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-08-14_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u63A8\u8FDB\u91CF\u5B50\u8BA1\u7B97\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-08-14_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u63A8\u8FDB\u91CF\u5B50\u8BA1\u7B97\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-08-14_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u63A8\u8FDB\u91CF\u5B50\u8BA1\u7B97\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5/original.html",
        hash: "75579a20be473f1cb020080d05b53bd0a0a6427294a05683ffa99e24731339b3",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-831a6a05",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u3015979\u53F7)",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u7684\u901A\u77E5\u53D1\u6539\u80FD\u6E90\u30142026\u3015979\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u89C4\u5212",
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-08-10",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4 \u56FD\u5BB6\u80FD\u6E90\u5C40\u5173\u4E8E\u5370\u53D1 \u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5 \u53D1\u6539\u80FD\u6E90\u30142026\u3015979\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u53D1\u5C55\u6539\u9769\u59D4\u3001\u80FD\u6E90\u5C40\u3001\u7164\u70AD\u884C\u4E1A\u7BA1\u7406\u90E8\u95E8\uFF0C\u6709\u5173\u4E2D\u592E\u4F01\u4E1A\uFF1A \u4E3A\u6DF1\u5165\u8D2F\u5F7B\u515A\u7684\u4E8C\u5341\u5C4A\u56DB\u4E2D\u5168\u4F1A\u7CBE\u795E\uFF0C\u5145\u5206\u53D1\u6325\u7164\u70AD\u5728\u80FD\u6E90\u4F9B\u5E94\u4F53\u7CFB\u4E2D\u7684\u57FA\u7840\u4FDD\u969C\u548C\u7CFB\u7EDF\u8C03\u8282\u4F5C\u7528\uFF0C\u52A0\u5FEB\u63A8\u8FDB\u7164\u70AD\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C\u6839\u636E\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\u89C4\u5212\u7EB2\u8981\u300B\u548C\u300A\u65B0\u578B\u80FD\u6E90\u4F53\u7CFB\u5EFA\u8BBE\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\uFF0C\u6211\u4EEC\u7814\u7A76\u5236\u5B9A\u4E86\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/zcfb/tz/202608/t20260810_1406952.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-10_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u3015979\u53F7)",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-10_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u3015979\u53F7)/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-10_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u3015979\u53F7)/original.html",
        hash: "831a6a0511b748b1f0a27bc0fe4abd81bd131d4090e9d690058c5125c59b2de8",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-9e99af36",
        title: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4 \u56FD\u5BB6\u80FD\u6E90\u5C40\u6709\u5173\u8D1F\u8D23\u540C\u5FD7\u5C31\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7B54\u8BB0\u8005\u95EE",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u53D1\u6539\u80FD\u6E90\u30142026\u3015979\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-08-10",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u8FD1\u65E5\uFF0C\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u56FD\u5BB6\u80FD\u6E90\u5C40\u8054\u5408\u5370\u53D1\u4E86\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\uFF08\u53D1\u6539\u80FD\u6E90\u30142026\u3015979\u53F7\uFF0C\u4EE5\u4E0B\u7B80\u79F0\u300A\u89C4\u5212\u300B\uFF09\u3002\u4E3A\u505A\u597D\u300A\u89C4\u5212\u300B\u7684\u8D2F\u5F7B\u843D\u5B9E\uFF0C\u8BB0\u8005\u91C7\u8BBF\u4E86\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u56FD\u5BB6\u80FD\u6E90\u5C40\u6709\u5173\u8D1F\u8D23\u540C\u5FD7\u3002 \u95EE\uFF1A\u300A\u89C4\u5212\u300B\u51FA\u53F0\u7684\u80CC\u666F\u662F\u4EC0\u4E48\uFF1F \u7B54\uFF1A \u7164\u70AD\u662F\u6211\u56FD\u57FA\u7840\u80FD\u6E90\uFF0C\u6538\u5173\u56FD\u8BA1\u6C11\u751F\u548C\u56FD\u5BB6\u80FD\u6E90\u5B89\u5168\u3002\u515A\u4E2D\u592E\u3001\u56FD\u52A1\u9662\u9AD8\u5EA6\u91CD\u89C6\u7164\u70AD\u53D1\u5C55\uFF0C\u4E60\u8FD1\u5E73\u603B\u4E66\u8BB0\u6307\u51FA\uFF0C\u8981\u7ACB\u8DB3\u56FD\u60C5\u3001\u63A7\u5236\u603B\u91CF\u3001\u515C\u4F4F\u5E95\u7EBF\uFF0C\u4FDD\u969C\u7164\u70AD\u4F9B\u5E94\u5B89\u5168\uFF0C\u6293\u597D\u6E05\u6D01\u4F4E\u78B3\u53D1\u5C55\uFF0C\u63A8\u8FDB\u7164\u70AD\u6D88\u8D39\u8F6C\u578B\u5347\u7EA7\uFF0C\u4E3A\u884C\u4E1A\u53D1\u5C55\u6307\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/jd/jd/202608/t20260810_1406951.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-10_\u56FD\u5BB6\u53D1\u6539\u59D4_\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4_\u56FD\u5BB6\u80FD\u6E90\u5C40\u6709\u5173\u8D1F\u8D23\u540C\u5FD7\u5C31\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7B54\u8BB0\u8005\u95EE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-10_\u56FD\u5BB6\u53D1\u6539\u59D4_\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4_\u56FD\u5BB6\u80FD\u6E90\u5C40\u6709\u5173\u8D1F\u8D23\u540C\u5FD7\u5C31\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7B54\u8BB0\u8005\u95EE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-10_\u56FD\u5BB6\u53D1\u6539\u59D4_\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4_\u56FD\u5BB6\u80FD\u6E90\u5C40\u6709\u5173\u8D1F\u8D23\u540C\u5FD7\u5C31\u300A\u7164\u70AD\u5DE5\u4E1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7B54\u8BB0\u8005\u95EE/original.html",
        hash: "9e99af36c31101b564eb1e8526b6a3247080da07e89171aafc65582c9f2b9c9f",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-7adbae69",
        title: "\u5173\u4E8E\u7533\u62A52026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u98CE\u9669\u9884\u8B66\u5206\u6790\u9879\u76EE\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-08-04",
        effective_date: "",
        deadline: "2026-08-24",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u4FC3\u8FDB\u4E0A\u6D77\u5E02\u91CD\u70B9\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C\u8FDB\u4E00\u6B65\u652F\u6301\u63D0\u5347\u4EA7\u4E1A\u521B\u65B0\u80FD\u529B\uFF0C\u9632\u8303\u5316\u89E3\u77E5\u8BC6\u4EA7\u6743\u98CE\u9669\uFF0C\u6211\u5C40\u4ECA\u5E74\u62DF\u5728\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u9886\u57DF\u7EC4\u7EC7\u5B9E\u65BD\u77E5\u8BC6\u4EA7\u6743\u98CE\u9669\u9884\u8B66\u5206\u6790\u9879\u76EE\uFF0C\u5E76\u7ED9\u4E88\u4E00\u5B9A\u9879\u76EE\u7ECF\u8D39\u652F\u6301\u3002\u73B0\u5C06\u6709\u5173\u7533\u62A5\u4E8B\u5B9C\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u7533\u62A5\u6761\u4EF6 1\u3001\u7533\u62A5\u5355\u4F4D\u4E3A\u77E5\u8BC6\u4EA7\u6743\u670D\u52A1\u673A\u6784\u6216\u793E\u4F1A\u7EC4\u7EC7\uFF0C\u53EF\u5355\u72EC\u7533\u62A5\uFF0C\u4E5F\u53EF\u7531\u4E00\u5BB6\u5355\u4F4D\u7275\u5934\u7EC4\u7EC7\u591A\u5BB6\u5355\u4F4D\u8054\u5408\u7533\u62A5\u3002 2\u3001\u7533\u62A5\u5355\u4F4D\u5728\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u9886\u57DF\u5177\u6709\u627F\u62C5\u672C\u9879\u76EE\u6240\u9700\u7684\u77E5\u8BC6\u4EA7\u6743\u4E13\u4E1A\u670D\u52A1\u80FD\u529B\u3001\u6570\u636E\u8D44\u6E90\u3001\u4EBA\u529B\u8D44\u6E90\u53CA\u76F8\u5173\u7ECF\u9A8C\u3002 3\u3001\u7533\u62A5\u5355\u4F4D\u7684\u793E\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20260804/b96b0bea9969483eb04d5b17a31fe4a8.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-08-04_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u7533\u62A52026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u98CE\u9669\u9884\u8B66\u5206\u6790\u9879\u76EE\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-08-04_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u7533\u62A52026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u98CE\u9669\u9884\u8B66\u5206\u6790\u9879\u76EE\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-08-04_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u7533\u62A52026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u98CE\u9669\u9884\u8B66\u5206\u6790\u9879\u76EE\u7684\u901A\u77E5/original.html",
        hash: "7adbae6930f012260268559a6aeef4f39dda6f2b31f1adb5a709c7f622d4c0a9",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-eedb0085",
        title: "\u4E0A\u6D77\u5E02\u8D28\u91CF\u5DE5\u4F5C\u9886\u5BFC\u5C0F\u7EC4\u5173\u4E8E\u5370\u53D1\u300A2026\u5E74\u4E0A\u6D77\u5E02\u6807\u51C6\u5316\u5DE5\u4F5C\u8981\u70B9\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-08-04",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E0A\u6D77\u5E02\u8D28\u91CF\u5DE5\u4F5C\u9886\u5BFC\u5C0F\u7EC4\u5173\u4E8E\u5370\u53D1\u300A2026\u5E74\u4E0A\u6D77\u5E02\u6807\u51C6\u5316\u5DE5\u4F5C\u8981\u70B9\u300B\u7684\u901A\u77E5 \u5404\u6709\u5173\u5355\u4F4D\uFF1A \u73B0\u5C06\u300A2026\u5E74\u4E0A\u6D77\u5E02\u6807\u51C6\u5316\u5DE5\u4F5C\u8981\u70B9\u300B\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\uFF0C\u8BA4\u771F\u843D\u5B9E\u3002 \u4E0A\u6D77\u5E02\u8D28\u91CF\u5DE5\u4F5C\u9886\u5BFC\u5C0F\u7EC4 2026\u5E747\u670815\u65E5 \uFF08\u6B64\u4EF6\u516C\u5F00\u53D1\u5E03\uFF09 2026\u5E74\u4E0A\u6D77\u5E02\u6807\u51C6\u5316\u5DE5\u4F5C\u8981\u70B9 2026\u5E74\uFF0C\u4E0A\u6D77\u5E02\u6807\u51C6\u5316\u5DE5\u4F5C\u7684\u603B\u4F53\u8981\u6C42\u662F\uFF1A\u4EE5\u4E60\u8FD1\u5E73\u65B0\u65F6\u4EE3\u4E2D\u56FD\u7279\u8272\u793E\u4F1A\u4E3B\u4E49\u601D\u60F3\u4E3A\u6307\u5BFC\uFF0C\u5168\u9762\u843D\u5B9E\u515A\u7684\u4E8C\u5341\u5927\u548C\u4E8C\u5341\u5C4A\u5386\u6B21\u5168\u4F1A\u7CBE\u795E\uFF0C\u805A\u7126\u670D\u52A1\u56FD\u5BB6\u6218\u7565\u548C\u672C\u5E02\u4E2D\u5FC3\u5DE5\u4F5C\uFF0C\u4EE5\u8D2F\u5F7B\u300A\u56FD\u5BB6\u6807\u51C6\u5316\u53D1\u5C55\u7EB2\u8981\u300B\u2026",
        source_url: "https://scjgj.sh.gov.cn/912/20260804/2c984a729fc5db84019fcb360da713f9.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-08-04_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u8D28\u91CF\u5DE5\u4F5C\u9886\u5BFC\u5C0F\u7EC4\u5173\u4E8E\u5370\u53D1\u300A2026\u5E74\u4E0A\u6D77\u5E02\u6807\u51C6\u5316\u5DE5\u4F5C\u8981\u70B9\u300B\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-08-04_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u8D28\u91CF\u5DE5\u4F5C\u9886\u5BFC\u5C0F\u7EC4\u5173\u4E8E\u5370\u53D1\u300A2026\u5E74\u4E0A\u6D77\u5E02\u6807\u51C6\u5316\u5DE5\u4F5C\u8981\u70B9\u300B\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-08-04_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u8D28\u91CF\u5DE5\u4F5C\u9886\u5BFC\u5C0F\u7EC4\u5173\u4E8E\u5370\u53D1\u300A2026\u5E74\u4E0A\u6D77\u5E02\u6807\u51C6\u5316\u5DE5\u4F5C\u8981\u70B9\u300B\u7684\u901A\u77E5/original.html",
        hash: "eedb00851c5e51a6bf0a007439e3893c70885628b94602517a8d9550bd36020f",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-ea69f702",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u65B0\u578B\u7535\u529B\u7CFB\u7EDF\u5EFA\u8BBE\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u3015942\u53F7)",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u7684\u901A\u77E5\u53D1\u6539\u80FD\u6E90\u30142026\u3015942\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u89C4\u5212"
        ],
        business_line: [],
        publish_date: "2026-08-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4 \u56FD\u5BB6\u80FD\u6E90\u5C40\u5173\u4E8E\u5370\u53D1 \u300A\u65B0\u578B\u7535\u529B\u7CFB\u7EDF\u5EFA\u8BBE\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5 \u53D1\u6539\u80FD\u6E90\u30142026\u3015942\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u53D1\u5C55\u6539\u9769\u59D4\u3001\u80FD\u6E90\u5C40\uFF0C\u5317\u4EAC\u5E02\u57CE\u5E02\u7BA1\u7406\u59D4\u5458\u4F1A\uFF0C\u6709\u5173\u4F01\u4E1A\uFF0C\u7535\u529B\u89C4\u5212\u8BBE\u8BA1\u603B\u9662\u3001\u6C34\u7535\u6C34\u5229\u89C4\u5212\u8BBE\u8BA1\u603B\u9662\u3001\u4E2D\u56FD\u7535\u529B\u4F01\u4E1A\u8054\u5408\u4F1A\uFF1A \u4E3A\u6DF1\u5165\u8D2F\u5F7B\u515A\u7684\u4E8C\u5341\u5927\u548C\u4E8C\u5341\u5C4A\u5386\u6B21\u5168\u4F1A\u7CBE\u795E\uFF0C\u8BA4\u771F\u843D\u5B9E\u56DB\u4E2D\u5168\u4F1A\u90E8\u7F72\uFF0C\u8DF5\u884C\u201C\u56DB\u4E2A\u9769\u547D\u3001\u4E00\u4E2A\u5408\u4F5C\u201D\u80FD\u6E90\u5B89\u5168\u65B0\u6218\u7565\uFF0C\u6839\u636E\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\u89C4\u5212\u7EB2\u8981\u300B\u548C\u300A\u65B0\u578B\u80FD\u6E90\u4F53\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/zcfb/tz/202608/t20260803_1406883.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-03_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u65B0\u578B\u7535\u529B\u7CFB\u7EDF\u5EFA\u8BBE\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u3015942\u53F7)",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-03_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u65B0\u578B\u7535\u529B\u7CFB\u7EDF\u5EFA\u8BBE\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u3015942\u53F7)/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-08-03_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u65B0\u578B\u7535\u529B\u7CFB\u7EDF\u5EFA\u8BBE\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u3015942\u53F7)/original.html",
        hash: "ea69f702946ea1d3c990a68d57399432da604303a7fd33d59d402084c228d112",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-7fb8c3c8",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u53D1\u5E03\u300A\u5927\u578B\u6D3B\u52A8\u78B3\u4E2D\u548C\u5B9E\u65BD\u8981\u6C42\u300B\u7B4913\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-07-31",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u6279\u51C6\u300A\u5927\u578B\u6D3B\u52A8\u78B3\u4E2D\u548C\u5B9E\u65BD\u8981\u6C42\u300B\u7B4913\u9879\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\uFF0C\u73B0\u4E88\u4EE5\u53D1\u5E03\u3002\u6279\u51C6\u53D1\u5E03\u7684\u5730\u65B9\u6807\u51C6\u76EE\u5F55\u8BE6\u89C1\u9644\u4EF6\u3002 \u9644\u4EF6\uFF1A\u6279\u51C6\u53D1\u5E03\u7684\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u76EE\u5F55 \u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 2026\u5E747\u670827\u65E5 \uFF08\u6B64\u4EF6\u516C\u5F00\u53D1\u5E03\uFF09",
        source_url: "https://scjgj.sh.gov.cn/912/20260731/2c984ad69f163268019fb5b6f10077c3.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-07-31_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u53D1\u5E03\u300A\u5927\u578B\u6D3B\u52A8\u78B3\u4E2D\u548C\u5B9E\u65BD\u8981\u6C42\u300B\u7B4913\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-07-31_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u53D1\u5E03\u300A\u5927\u578B\u6D3B\u52A8\u78B3\u4E2D\u548C\u5B9E\u65BD\u8981\u6C42\u300B\u7B4913\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-07-31_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u53D1\u5E03\u300A\u5927\u578B\u6D3B\u52A8\u78B3\u4E2D\u548C\u5B9E\u65BD\u8981\u6C42\u300B\u7B4913\u9879\u5730\u65B9\u6807\u51C6\u7684\u516C\u544A/original.html",
        hash: "7fb8c3c8aae1af6ee833bab306e194b8f4c4f1f255530f03be4a89ed1773df67",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-1560b52b",
        title: "\u4E2D\u5171\u4E2D\u592E\u653F\u6CBB\u5C40\u53EC\u5F00\u4F1A\u8BAE \u51B3\u5B9A\u53EC\u5F00\u4E8C\u5341\u5C4A\u4E94\u4E2D\u5168\u4F1A \u5206\u6790\u7814\u7A76\u5F53\u524D\u7ECF\u6D4E\u5F62\u52BF\u548C\u7ECF\u6D4E\u5DE5\u4F5C \u4E2D\u5171\u4E2D\u592E\u603B\u4E66\u8BB0\u4E60\u8FD1\u5E73\u4E3B\u6301\u4F1A\u8BAE",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u4F1A\u8BAE\u516C\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u89C4\u5212"
        ],
        business_line: [],
        publish_date: "2026-07-30",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4E2D\u5171\u4E2D\u592E\u653F\u6CBB\u5C407\u670830\u65E5\u53EC\u5F00\u4F1A\u8BAE\uFF0C\u51B3\u5B9A\u4ECA\u5E7410\u6708\u5728\u5317\u4EAC\u53EC\u5F00\u4E2D\u56FD\u5171\u4EA7\u515A\u7B2C\u4E8C\u5341\u5C4A\u4E2D\u592E\u59D4\u5458\u4F1A\u7B2C\u4E94\u6B21\u5168\u4F53\u4F1A\u8BAE\uFF0C\u4E3B\u8981\u8BAE\u7A0B\u662F\uFF0C\u4E2D\u5171\u4E2D\u592E\u653F\u6CBB\u5C40\u5411\u4E2D\u592E\u59D4\u5458\u4F1A\u62A5\u544A\u5DE5\u4F5C\uFF0C\u7814\u7A76\u6301\u4E4B\u4EE5\u6052\u63A8\u8FDB\u5168\u9762\u4ECE\u4E25\u6CBB\u515A\u82E5\u5E72\u91CD\u5927\u95EE\u9898\u3002\u4F1A\u8BAE\u5206\u6790\u7814\u7A76\u5F53\u524D\u7ECF\u6D4E\u5F62\u52BF\uFF0C\u90E8\u7F72\u4E0B\u534A\u5E74\u7ECF\u6D4E\u5DE5\u4F5C\u3002\u4E2D\u5171\u4E2D\u592E\u603B\u4E66\u8BB0\u4E60\u8FD1\u5E73\u4E3B\u6301\u4F1A\u8BAE\u3002",
        source_url: "https://www.gov.cn/yaowen/liebiao/202607/content_7077056.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-30_\u515A\u4E2D\u592E_\u653F\u6CBB\u5C40\u4F1A\u8BAE\u7ECF\u6D4E\u5F62\u52BF",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-30_\u515A\u4E2D\u592E_\u653F\u6CBB\u5C40\u4F1A\u8BAE\u7ECF\u6D4E\u5F62\u52BF/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-30_\u515A\u4E2D\u592E_\u653F\u6CBB\u5C40\u4F1A\u8BAE\u7ECF\u6D4E\u5F62\u52BF/original.html",
        hash: "1560b52b3e41a6f7e425876dc387611b95115a8d5ece0e925023a9d9da83e375",
        version: "v1",
        first_seen: "2026-07-30",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2026-4c028f89",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151067\u53F7)",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u7684\u901A\u77E5\u53D1\u6539\u80FD\u6E90\u30142026\u30151067\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u89C4\u5212",
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-07-23",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4 \u56FD\u5BB6\u80FD\u6E90\u5C40\u5173\u4E8E\u5370\u53D1 \u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5 \u53D1\u6539\u80FD\u6E90\u30142026\u30151067\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u53D1\u5C55\u6539\u9769\u3001\u80FD\u6E90\u4E3B\u7BA1\u90E8\u95E8\uFF0C\u56FD\u5BB6\u80FD\u6E90\u5C40\u5404\u6D3E\u51FA\u673A\u6784\uFF0C\u6709\u5173\u4E2D\u592E\u4F01\u4E1A\uFF1A \u4E3A\u6DF1\u5165\u8D2F\u5F7B\u515A\u7684\u4E8C\u5341\u5927\u548C\u4E8C\u5341\u5C4A\u5386\u6B21\u5168\u4F1A\u7CBE\u795E\uFF0C\u8BA4\u771F\u843D\u5B9E\u56DB\u4E2D\u5168\u4F1A\u90E8\u7F72\uFF0C\u6DF1\u5165\u8DF5\u884C\u201C\u56DB\u4E2A\u9769\u547D\u3001\u4E00\u4E2A\u5408\u4F5C\u201D\u80FD\u6E90\u5B89\u5168\u65B0\u6218\u7565\uFF0C\u951A\u5B9A\u78B3\u8FBE\u5CF0\u78B3\u4E2D\u548C\u76EE\u6807\uFF0C\u63A8\u52A8\u53EF\u518D\u751F\u80FD\u6E90\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C\u6839\u636E\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\u89C4\u5212\u7EB2\u8981\u300B\u548C\u300A\u65B0\u578B\u80FD\u6E90\u4F53\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/zcfb/tz/202607/t20260723_1406641.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-23_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151067\u53F7)",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-23_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151067\u53F7)/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-23_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7684\u901A\u77E5(\u53D1\u6539\u80FD\u6E90\u30142026\u30151067\u53F7)/original.html",
        hash: "4c028f89a029ae8bad902097512efafa32e43381cdeb7d8a6fd53ff64c6100b7",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-e4c2ad22",
        title: "\u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7B54\u8BB0\u8005\u95EE",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-07-23",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u8FD1\u65E5\uFF0C\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u56FD\u5BB6\u80FD\u6E90\u5C40\u8054\u5408\u5370\u53D1\u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u300A\u89C4\u5212\u300B\uFF09\u3002\u300A\u89C4\u5212\u300B\u5BF9\u201C\u5341\u4E94\u4E94\u201D\u671F\u95F4\u63A8\u52A8\u53EF\u518D\u751F\u80FD\u6E90\u9AD8\u8D28\u91CF\u53D1\u5C55\u4F5C\u51FA\u54EA\u4E9B\u90E8\u7F72\uFF1F\u8BB0\u8005\u4E13\u8BBF\u4E86\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u56FD\u5BB6\u80FD\u6E90\u5C40\u6709\u5173\u8D1F\u8D23\u540C\u5FD7\u3002 \u95EE\u98981\uFF1A\u201C\u5341\u4E94\u4E94\u201D\u65F6\u671F\u6211\u56FD\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u9762\u4E34\u54EA\u4E9B\u65B0\u5F62\u52BF\uFF1F\u300A\u89C4\u5212\u300B\u63D0\u51FA\u201C\u5341\u4E94\u4E94\u201D\u65F6\u671F\u8981\u4EE5\u201C\u6269\u91CF\u63D0\u8D28\u3001\u53EF\u9760\u66FF\u4EE3\u201D\u4E3A\u4E3B\u7EBF\uFF0C\u6211\u4EEC\u5E94\u5982\u4F55\u51C6\u786E\u628A\u63E1\u8FD9\u4E00\u4E3B\u7EBF\u7684\u6DF1\u523B\u5185\u6DB5\uFF1F \u7B54\uFF1A\u201C\u5341\u56DB\u4E94\u201D\u4EE5\u6765\uFF0C\u6211\u56FD\u5DF2\u6784\u5EFA\u8D77\u5168\u7403\u6700\u5927\u3001\u53D1\u5C55\u6700\u5FEB\u7684\u53EF\u518D\u751F\u80FD\u6E90\u4F53\u7CFB\uFF0C\u5F62\u6210\u4E86\u5168\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/jd/jd/202607/t20260723_1406645.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-23_\u56FD\u5BB6\u53D1\u6539\u59D4_\u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7B54\u8BB0\u8005\u95EE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-23_\u56FD\u5BB6\u53D1\u6539\u59D4_\u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7B54\u8BB0\u8005\u95EE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-23_\u56FD\u5BB6\u53D1\u6539\u59D4_\u300A\u53EF\u518D\u751F\u80FD\u6E90\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u300B\u7B54\u8BB0\u8005\u95EE/original.html",
        hash: "e4c2ad224d43797c81736b1805552502a252ecaa1ea257443b203cd4bb9f6917",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-121b94a0",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 \u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A \u4E0A\u6D77\u5E02\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u4EBA\u5DE5\u667A\u80FD\u6807\u51C6\u4F53\u7CFB\u5EFA\u8BBE\u6307\u5357\uFF082026\u20142028\u5E74\uFF09\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "\u6CAA\u5E9C\u529E\u53D1\u30142024\u301527\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u672C\u4F53"
        ],
        publish_date: "2026-07-22",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 \u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A \u4E0A\u6D77\u5E02\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u4EBA\u5DE5\u667A\u80FD\u6807\u51C6\u4F53\u7CFB\u5EFA\u8BBE\u6307\u5357\uFF082026\u20142028\u5E74\uFF09\u300B\u7684\u901A\u77E5 \u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u6DF1\u5165\u843D\u5B9E\u201C\u4EBA\u5DE5\u667A\u80FD\uFF0B\u201D\u6218\u7565\u90E8\u7F72\uFF0C\u52A0\u5FEB\u5EFA\u8BBE\u4EBA\u5DE5\u667A\u80FD\u201C\u4E0A\u6D77\u9AD8\u5730\u201D\uFF0C\u5E02\u5E02\u573A\u76D1\u7BA1\u5C40\u3001\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u3001\u5E02\u79D1\u59D4\u7B49\u7EC4\u7EC7\u7F16\u5236\u4E86\u300A\u4E0A\u6D77\u5E02\u4EBA\u5DE5\u667A\u80FD\u6807\u51C6\u4F53\u7CFB\u5EFA\u8BBE\u6307\u5357\uFF082026\u20142028\u5E74\uFF09\u300B\u3002\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\u8D2F\u5F7B\u843D\u5B9E\u3002 \u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 \u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A \u4E0A\u6D77\u5E02\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A 202\u2026",
        source_url: "https://scjgj.sh.gov.cn/912/20260722/2c984a729eef30f0019f88d8454e5589.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-07-22_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A_\u4E0A\u6D77\u5E02\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u4EBA\u5DE5\u667A\u80FD\u6807\u51C6\u4F53\u7CFB\u5EFA\u8BBE\u6307\u5357\uFF08202",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-07-22_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A_\u4E0A\u6D77\u5E02\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u4EBA\u5DE5\u667A\u80FD\u6807\u51C6\u4F53\u7CFB\u5EFA\u8BBE\u6307\u5357\uFF08202/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-07-22_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40_\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u548C\u4FE1\u606F\u5316\u59D4\u5458\u4F1A_\u4E0A\u6D77\u5E02\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u4EBA\u5DE5\u667A\u80FD\u6807\u51C6\u4F53\u7CFB\u5EFA\u8BBE\u6307\u5357\uFF08202/original.html",
        hash: "121b94a085d078cad5ccc9be1ad1fe3877fbb3c2c576af3ca07a8bc8396944e2",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-a67ec0fc",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u540C\u610F\u4E0A\u6D77\u5E02\u4F4E\u7A7A\u7ECF\u6D4E\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u7EC4\u5EFA\u65B9\u6848\u7684\u6279\u590D",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6",
          "\u4EA7\u4E1A"
        ],
        business_line: [],
        publish_date: "2026-07-22",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u540C\u610F\u4E0A\u6D77\u5E02\u4F4E\u7A7A\u7ECF\u6D4E\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u7EC4\u5EFA\u65B9\u6848\u7684\u6279\u590D \u4E0A\u6D77\u4F4E\u7A7A\u7ECF\u6D4E\u4EA7\u4E1A\u53D1\u5C55\u6709\u9650\u516C\u53F8\uFF1A \u4F60\u5355\u4F4D\u300A\u5173\u4E8E\u62A5\u8BF7\u6279\u51C6\u4E0A\u6D77\u5E02\u4F4E\u7A7A\u7ECF\u6D4E\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u7EC4\u5EFA\u65B9\u6848\u7684\u8BF7\u793A\u300B\u6536\u6089\uFF0C\u7ECF\u7814\u7A76\uFF0C\u73B0\u6279\u590D\u5982\u4E0B\uFF1A \u540C\u610F\u4E0A\u6D77\u5E02\u4F4E\u7A7A\u7ECF\u6D4E\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u7EC4\u5EFA\u65B9\u6848\uFF0C\u79D8\u4E66\u5904\u627F\u62C5\u5355\u4F4D\u4E3A\u4E0A\u6D77\u4F4E\u7A7A\u7ECF\u6D4E\u4EA7\u4E1A\u53D1\u5C55\u6709\u9650\u516C\u53F8\uFF0C\u59D4\u545848\u4EBA\uFF0C\u5177\u4F53\u7EC4\u6210\u4EBA\u5458\u5982\u4E0B\uFF1A \u4E3B\u4EFB\u59D4\u5458\uFF1A\u84B2\u4E9A\u9E4F \u526F\u4E3B\u4EFB\u59D4\u5458\uFF1A\u5B8B\u96EA\u67AB\u3001\u9648 \u65B9\u3001\u7530 \u529B\u3001\u9EC4\u9E4F\u98DE \u59D4\u5458\u517C\u79D8\u4E66\u957F\uFF1A\u5510 \u6CE2 \u59D4\u5458\u517C\u526F\u79D8\u4E66\u957F\uFF1A\u5F20\u6D2A\u6D77\u3001\u5510\u4F1F\u5BBE \u59D4\u2026",
        source_url: "https://scjgj.sh.gov.cn/912/20260722/2c984a729eef30f0019f88d0d2095543.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-07-22_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u540C\u610F\u4E0A\u6D77\u5E02\u4F4E\u7A7A\u7ECF\u6D4E\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u7EC4\u5EFA\u65B9\u6848\u7684\u6279\u590D",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-07-22_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u540C\u610F\u4E0A\u6D77\u5E02\u4F4E\u7A7A\u7ECF\u6D4E\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u7EC4\u5EFA\u65B9\u6848\u7684\u6279\u590D/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-07-22_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u540C\u610F\u4E0A\u6D77\u5E02\u4F4E\u7A7A\u7ECF\u6D4E\u6807\u51C6\u5316\u6280\u672F\u59D4\u5458\u4F1A\u7EC4\u5EFA\u65B9\u6848\u7684\u6279\u590D/original.html",
        hash: "a67ec0fc4adf6e23d838c994ab860e6de0bceec40c89eccb8365d717c7309c85",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-a3967c7a",
        title: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u81EA\u7136\u8D44\u6E90\u90E8\u3001\u6C34\u5229\u90E8\u8054\u5408\u5370\u53D1\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u89C4\u5212",
          "\u6807\u51C6"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-07-17",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\u89C4\u5212\u7EB2\u8981\u300B\u5173\u4E8E\u58EE\u5927\u6D77\u6C34\u6DE1\u5316\u7B49\u6D77\u6D0B\u65B0\u5174\u4EA7\u4E1A\u76F8\u5173\u90E8\u7F72\uFF0C\u52A0\u5FEB\u63A8\u8FDB\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C\u8FD1\u65E5\uFF0C\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u81EA\u7136\u8D44\u6E90\u90E8\u3001\u6C34\u5229\u90E8\u8054\u5408\u5370\u53D1\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u300A\u884C\u52A8\u65B9\u6848\u300B\uFF09\u3002 \u300A\u884C\u52A8\u65B9\u6848\u300B\u805A\u7126\u6C34\u8D44\u6E90\u8282\u7EA6\u4FDD\u62A4\u4E0E\u6D77\u6D0B\u5F3A\u56FD\u5EFA\u8BBE\u6218\u7565\u76EE\u6807\uFF0C\u575A\u6301\u5E02\u573A\u5316\u63A8\u8FDB\u539F\u5219\uFF0C\u4EE5\u62D3\u5C55\u5E94\u7528\u573A\u666F\u4E3A\u4E3B\u7EBF\uFF0C\u4EE5\u5F3A\u5316\u79D1\u6280\u521B\u65B0\u4E3A\u52A8\u529B\uFF0C\u4EE5\u5065\u5168\u653F\u7B56\u6807\u51C6\u4E3A\u4FDD\u969C\uFF0C\u90E8\u7F72\u5B9E\u65BD\u57CE\u5E02\u6C34\u5B89\u5168\u5F3A\u97E7\u6027\u3001\u6D77\u5C9B\u53CA\u8239\u8236\u4F9B\u6C34\u63D0\u80FD\u7EA7\u3001\u5DE5\u4E1A\u5229\u7528\u6269\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/jd/jd/202607/t20260717_1406556.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-17_\u56FD\u5BB6\u53D1\u6539\u59D4_\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u81EA\u7136\u8D44\u6E90\u90E8\u3001\u6C34\u5229\u90E8\u8054\u5408\u5370\u53D1\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-17_\u56FD\u5BB6\u53D1\u6539\u59D4_\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u81EA\u7136\u8D44\u6E90\u90E8\u3001\u6C34\u5229\u90E8\u8054\u5408\u5370\u53D1\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-17_\u56FD\u5BB6\u53D1\u6539\u59D4_\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u81EA\u7136\u8D44\u6E90\u90E8\u3001\u6C34\u5229\u90E8\u8054\u5408\u5370\u53D1\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B/original.html",
        hash: "a3967c7a6096e20766eb691ecab197e271a16efc0fba726adbba392989399c96",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-60b53cdc",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B\u7684\u901A\u77E5(\u53D1\u6539\u73AF\u8D44\u30142026\u30151062\u53F7)",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u7684\u901A\u77E5\u53D1\u6539\u73AF\u8D44\u30142026\u30151062\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u6807\u51C6",
          "\u4EA7\u4E1A"
        ],
        business_line: [],
        publish_date: "2026-07-16",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u81EA\u7136\u8D44\u6E90\u90E8\u3001\u6C34\u5229\u90E8\u5173\u4E8E\u5370\u53D1 \u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B\u7684\u901A\u77E5 \u53D1\u6539\u73AF\u8D44\u30142026\u30151062\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u53D1\u5C55\u6539\u9769\u59D4\u3001\u81EA\u7136\u8D44\u6E90\u4E3B\u7BA1\u90E8\u95E8\u3001\u6C34\u5229\uFF08\u6C34\u52A1\uFF09\u5385\uFF08\u5C40\uFF09\uFF0C\u4E0A\u6D77\u5E02\u6D77\u6D0B\u5C40\u3001\u6D59\u6C5F\u7701\u6D77\u6D0B\u7ECF\u6D4E\u53D1\u5C55\u5385\u3001\u798F\u5EFA\u7701\u6D77\u6D0B\u4E0E\u6E14\u4E1A\u5C40\u3001\u5C71\u4E1C\u7701\u6D77\u6D0B\u5C40\u3001\u5E7F\u897F\u58EE\u65CF\u81EA\u6CBB\u533A\u6D77\u6D0B\u5C40\u3001\u6D77\u5357\u7701\u6D77\u6D0B\u5385\uFF1A \u4E3A\u52A0\u5FEB\u63A8\u8FDB\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C\u4FC3\u8FDB\u6D77\u6C34\u6DE1\u5316\u89C4\u6A21\u5316\u5229\u7528\uFF0C\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u3001\u81EA\u7136\u8D44\u6E90\u90E8\u3001\u6C34\u5229\u90E8\u8054\u5408\u6709\u5173\u90E8\u95E8\u7EC4\u7EC7\u7F16\u5236\u4E86\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u2026",
        source_url: "https://www.ndrc.gov.cn/xxgk/zcfb/tz/202607/t20260716_1406539.html",
        source_name: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        source_tier: "L1",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-16_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B\u7684\u901A\u77E5(\u53D1\u6539\u73AF\u8D44\u30142026\u30151062\u53F7)",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-16_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B\u7684\u901A\u77E5(\u53D1\u6539\u73AF\u8D44\u30142026\u30151062\u53F7)/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-07-16_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5173\u4E8E\u5370\u53D1\u300A\u6D77\u6C34\u6DE1\u5316\u4EA7\u4E1A\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B\u7684\u901A\u77E5(\u53D1\u6539\u73AF\u8D44\u30142026\u30151062\u53F7)/original.html",
        hash: "60b53cdc032883c70129e8e70f46317bb99b773b19df84ba3803a018004d5f23",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-4c47f2f4",
        title: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u7EC8\u6B62\u300A\u573A\u5730\u73AF\u5883\u8C03\u67E5\u6280\u672F\u89C4\u8303\u300B\u7B49196\u9879\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        doc_number: "\u5E02\u76D1\u6807\u521B\u51FD\u30142025\u3015712\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u6807\u51C6"
        ],
        business_line: [],
        publish_date: "2026-07-09",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u7EC8\u6B62\u300A\u573A\u5730\u73AF\u5883\u8C03\u67E5\u6280\u672F\u89C4\u8303\u300B\u7B49196\u9879\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5 \u5404\u9879\u76EE\u63D0\u51FA\u5355\u4F4D\u3001\u6280\u672F\u5F52\u53E3\u5355\u4F4D\u3001\u4E3B\u8981\u8D77\u8349\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u6807\u51C6\u5316\u6CD5\u300B\u300A\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u7BA1\u7406\u529E\u6CD5\u300B\u4EE5\u53CA\u300A\u5E02\u573A\u76D1\u7BA1\u603B\u5C40\u529E\u516C\u5385\u5173\u4E8E\u5168\u9762\u5F00\u5C55\u5730\u65B9\u6807\u51C6\u6E05\u7406\u5DE5\u4F5C\u7684\u901A\u77E5\u300B\uFF08\u5E02\u76D1\u6807\u521B\u51FD\u30142025\u3015712\u53F7\uFF09\u7684\u8981\u6C42\uFF0C\u7ECF\u5404\u9879\u76EE\u63D0\u51FA\u5355\u4F4D\u81EA\u67E5\u8BC4\u4F30\u3001\u5E02\u5E02\u573A\u76D1\u7BA1\u5C40\u590D\u6838\uFF0C\u51B3\u5B9A\u7EC8\u6B62\u300A\u573A\u5730\u73AF\u5883\u8C03\u67E5\u6280\u672F\u89C4\u8303\u300B\u7B49196\u9879\u4E0A\u6D77\u5E02\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\uFF08\u89C1\u9644\u4EF6\uFF09\u3002 \u8BF7\u5404\u6709\u5173\u5355\u4F4D\u8FDB\u4E00\u2026",
        source_url: "https://scjgj.sh.gov.cn/912/20260709/2c984ad69f163268019f44b3ebb31755.html",
        source_name: "\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-07-09_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u7EC8\u6B62\u300A\u573A\u5730\u73AF\u5883\u8C03\u67E5\u6280\u672F\u89C4\u8303\u300B\u7B49196\u9879\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-07-09_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u7EC8\u6B62\u300A\u573A\u5730\u73AF\u5883\u8C03\u67E5\u6280\u672F\u89C4\u8303\u300B\u7B49196\u9879\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-07-09_\u4E0A\u6D77\u5E02\u5E02\u76D1\u5C40\xB7\u6807\u51C6\u5316_\u4E0A\u6D77\u5E02\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40\u5173\u4E8E\u7EC8\u6B62\u300A\u573A\u5730\u73AF\u5883\u8C03\u67E5\u6280\u672F\u89C4\u8303\u300B\u7B49196\u9879\u5730\u65B9\u6807\u51C6\u5236\u4FEE\u8BA2\u9879\u76EE\u8BA1\u5212\u7684\u901A\u77E5/original.html",
        hash: "4c47f2f4a95fb0e96e83687699d980802de9bac23e1a5c9f263a8bbb92fecaac",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "MIN-2026-10d1bbcf",
        title: "\u56FD\u5BB6\u6570\u636E\u5C40\u7EFC\u5408\u53F8\u5173\u4E8E\u5370\u53D1\u300A\u6570\u636E\u4EA7\u6743\u767B\u8BB0\u5DE5\u4F5C\u6307\u5F15\uFF08\u8BD5\u884C\uFF09\u300B\u7684\u901A\u77E5",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        doc_number: "\u7684\u901A\u77E5\u56FD\u6570\u7EFC\u653F\u7B56\u30142026\u301535\u53F7",
        level: "\u90E8\u59D4",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-07-04",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u56FD\u5BB6\u6570\u636E\u5C40\u7EFC\u5408\u53F8\u5173\u4E8E\u5370\u53D1 \u300A\u6570\u636E\u4EA7\u6743\u767B\u8BB0\u5DE5\u4F5C\u6307\u5F15\uFF08\u8BD5\u884C\uFF09\u300B\u7684\u901A\u77E5 \u56FD\u6570\u7EFC\u653F\u7B56\u30142026\u301535\u53F7 \u5404\u7701\u3001\u81EA\u6CBB\u533A\u3001\u76F4\u8F96\u5E02\u3001\u65B0\u7586\u751F\u4EA7\u5EFA\u8BBE\u5175\u56E2\u6570\u636E\u7BA1\u7406\u90E8\u95E8\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u515A\u4E2D\u592E\u3001\u56FD\u52A1\u9662\u5173\u4E8E\u5EFA\u7ACB\u5065\u5168\u6570\u636E\u57FA\u7840\u5236\u5EA6\u7684\u51B3\u7B56\u90E8\u7F72\uFF0C\u843D\u5B9E\u6570\u636E\u4EA7\u6743\u5236\u5EA6\uFF0C\u56FD\u5BB6\u6570\u636E\u5C40\u5236\u5B9A\u4E86\u300A\u6570\u636E\u4EA7\u6743\u767B\u8BB0\u5DE5\u4F5C\u6307\u5F15\uFF08\u8BD5\u884C\uFF09\u300B\u3002\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\u53C2\u7167\u843D\u5B9E\uFF0C\u79EF\u6781\u63A8\u52A8\u6784\u5EFA\u5168\u56FD\u7EDF\u4E00\u7684\u6570\u636E\u4EA7\u6743\u767B\u8BB0\u5236\u5EA6\uFF0C\u4FC3\u8FDB\u6570\u636E\u5B89\u5168\u5408\u89C4\u9AD8\u6548\u6D41\u901A\u4F7F\u7528\u3002 \u56FD\u5BB6\u6570\u636E\u5C40\u7EFC\u5408\u53F8 2026\u5E747\u67081\u65E5 \uFF08\u6B64\u4EF6\u4E3B\u52A8\u516C\u5F00\uFF09\u2026",
        source_url: "https://www.nda.gov.cn/sjj/zwgk/tzgg/0703/20260703230745065425855_pc.html",
        source_name: "\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A",
        source_tier: "L1",
        folder: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-07-04_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6570\u636E\u5C40\u7EFC\u5408\u53F8\u5173\u4E8E\u5370\u53D1\u300A\u6570\u636E\u4EA7\u6743\u767B\u8BB0\u5DE5\u4F5C\u6307\u5F15\uFF08\u8BD5\u884C\uFF09\u300B\u7684\u901A\u77E5",
        path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-07-04_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6570\u636E\u5C40\u7EFC\u5408\u53F8\u5173\u4E8E\u5370\u53D1\u300A\u6570\u636E\u4EA7\u6743\u767B\u8BB0\u5DE5\u4F5C\u6307\u5F15\uFF08\u8BD5\u884C\uFF09\u300B\u7684\u901A\u77E5/content.md",
        original_path: "02_\u90E8\u59D4\u4EA7\u4E1A/\u539F\u6587/2026-07-04_\u56FD\u5BB6\u6570\u636E\u5C40\xB7\u901A\u77E5\u516C\u544A_\u56FD\u5BB6\u6570\u636E\u5C40\u7EFC\u5408\u53F8\u5173\u4E8E\u5370\u53D1\u300A\u6570\u636E\u4EA7\u6743\u767B\u8BB0\u5DE5\u4F5C\u6307\u5F15\uFF08\u8BD5\u884C\uFF09\u300B\u7684\u901A\u77E5/original.html",
        hash: "10d1bbcf26d760ec224e33ec08d5478defb3a64e73cbd2356486c4e17d9b1544",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-79bfa942",
        title: "\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u6768\u6D66\u533A\u5DE5\u7A0B\u603B\u627F\u5305\u3001\u5168\u8FC7\u7A0B\u5DE5\u7A0B\u54A8\u8BE2\u653F\u7B56\u7533\u62A5\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202613",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-07-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u533A\u6295\u8D44\u4FC3\u8FDB\u529E\u3001\u5404\u79D1\u6280\u56ED\u533A\u3001\u5404\u76F8\u5173\u5355\u4F4D\uFF1A \u4E3A\u5927\u529B\u4FC3\u8FDB\u672C\u533A\u5DE5\u7A0B\u603B\u627F\u5305\u3001\u5168\u8FC7\u7A0B\u5DE5\u7A0B\u54A8\u8BE2\u4E1A\u52A1\u53D1\u5C55\uFF0C\u6839\u636E\u300A\u6768\u6D66\u533A\u52A0\u5FEB\u79D1\u6280\u670D\u52A1\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\u82E5\u5E72\u63AA\u65BD\u300B\uFF08\u6768\u79D1\u7ECF\u89C4\u30142026\u30153\u53F7\uFF09\uFF0C\u533A\u79D1\u6280\u7ECF\u6D4E\u59D4\u5F00\u5C552026\u5E74\u5EA6\u5DE5\u7A0B\u603B\u627F\u5305\u3001\u5168\u8FC7\u7A0B\u5DE5\u7A0B\u54A8\u8BE2\u653F\u7B56\u7533\u62A5\u5DE5\u4F5C\uFF0C\u73B0\u5C06\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\u3002 \u4E00\u3001\u7533\u62A5\u4E3B\u4F53\u6761\u4EF6 \u4F9D\u6CD5\u4F9D\u89C4\u5F00\u5C55\u5DE5\u7A0B\u603B\u627F\u5305\u3001\u5168\u8FC7\u7A0B\u5DE5\u7A0B\u54A8\u8BE2\u4E1A\u52A1\u7684\u4F01\u4E1A\u3002\u4F01\u4E1A\u9700\u5177\u6709\u5065\u5168\u7684\u8D22\u52A1\u7BA1\u7406\u5236\u5EA6\uFF0C\u4F1A\u8BA1\u4FE1\u7528\u3001\u7EB3\u7A0E\u4FE1\u7528\u548C\u793E\u4F1A\u8BDA\u4FE1\u5EA6\u826F\u597D\uFF0C\u4E09\u5E74\u5185\u65E0\u4E25\u91CD\u5931\u4FE1\u884C\u4E3A\u548C\u8FDD\u6CD5\u8FDD\u89C4\u884C\u4E3A\u3002 \u4E8C\u3001\u7533\u62A5\u6750\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/190/3563.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-07-03_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u6768\u6D66\u533A\u5DE5\u7A0B\u603B\u627F\u5305\u3001\u5168\u8FC7\u7A0B\u5DE5\u7A0B\u54A8\u8BE2\u653F\u7B56\u7533\u62A5\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-07-03_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u6768\u6D66\u533A\u5DE5\u7A0B\u603B\u627F\u5305\u3001\u5168\u8FC7\u7A0B\u5DE5\u7A0B\u54A8\u8BE2\u653F\u7B56\u7533\u62A5\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-07-03_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u6768\u6D66\u533A\u5DE5\u7A0B\u603B\u627F\u5305\u3001\u5168\u8FC7\u7A0B\u5DE5\u7A0B\u54A8\u8BE2\u653F\u7B56\u7533\u62A5\u7684\u901A\u77E5/original.html",
        hash: "79bfa942431cfb56d19e829302b4abac9719d6198e342252bb5f67fc89092320",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-a40b6579",
        title: "\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202612",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-07-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u6DF1\u5316\u4E0A\u6D77\u79D1\u521B\u4E2D\u5FC3\u91CD\u8981\u627F\u8F7D\u533A\u3001\u56FD\u5BB6\u521B\u65B0\u578B\u57CE\u533A\u5EFA\u8BBE\uFF0C\u6253\u9020\u4E00\u6279\u5177\u6709\u56FD\u5185\u5916\u884C\u4E1A\u7ADE\u4E89\u4F18\u52BF\u7684\u5C0F\u5DE8\u4EBA\u4F01\u4E1A\uFF0C\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u79D1\u6280\u548C\u7ECF\u6D4E\u59D4\u5458\u4F1A\u6839\u636E\u300A\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u5B9E\u65BD\u529E\u6CD5\u300B\uFF08\u6768\u79D1\u89C4\u30142022\u30151\u53F7\uFF09\uFF0C\u542F\u52A8\u5B9E\u65BD2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\uFF0C\u73B0\u5C31\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u9002\u7528\u5BF9\u8C61 \u7B26\u5408\u79D1\u6280\u4FE1\u7528\u7BA1\u7406\u8981\u6C42\u7684\u975E\u4E0A\u5E02\u4F01\u4E1A\uFF0C\u5206\u4E3A\u79D1\u6280\u5C0F\u5DE8\u4EBA\u4F01\u4E1A\uFF08\u539F\u53CC\u521B\u5C0F\u5DE8\u4EBA\u4F01\u4E1A\uFF09\u4E0E\u79D1\u6280\u5C0F\u5DE8\u4EBA\u57F9\u80B2\u4F01\u4E1A\uFF08\u539F\u79D1\u6280\u5C0F\u5DE8\u4EBA\u4F01\u4E1A\uFF09\u4E24\u7C7B\u4E88\u4EE5\u652F\u6301\u3002\u79D1\u6280\u5C0F\u5DE8\u4EBA\u4F01\u4E1A\u6700\u9AD8\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/190/3557.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-07-03_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-07-03_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-07-03_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5/original.html",
        hash: "a40b6579b3f5ccbc96e02bf9b4fc9c20fb1b1383973a0663ff631c19985f7220",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-1da0c839",
        title: "\u5173\u4E8E\u5F00\u5C55\u6768\u6D66\u533A\u5E02\u7EA7\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A2025\u5E74\u5EA6\u8003\u6838\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202611",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-06-18",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u76F8\u5173\u5355\u4F4D\u3001\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A\uFF1A \u6839\u636E\u300A\u4E0A\u6D77\u5E02\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A\u63D0\u5347\u53D1\u5C55\u884C\u52A8\u65B9\u6848\u300B\u548C\u300A\u6768\u6D66\u533A\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u6768\u5546\u52A1\u59D4\u89C4\u30142021\u30152\u53F7\uFF09\u53CA\u65B0\u4E00\u8F6E\u4E0A\u6D77\u5E02\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A\u8BA4\u5B9A\u5DE5\u4F5C\u7684\u76F8\u5173\u8981\u6C42\uFF0C\u4E3A\u63A8\u8FDB\u672C\u533A\u5E02\u7EA7\u6587\u521B\u56ED\u533A\u7684\u9AD8\u53D1\u5C55\u53D1\u5C55\uFF0C\u6709\u6548\u8BC4\u4EF7\u5404\u6587\u521B\u56ED\u533A\u4E00\u5E74\u6765\u7684\u5DE5\u4F5C\u6210\u679C\uFF0C\u73B0\u5C31\u505A\u597D\u6768\u6D66\u533A\u5E02\u7EA7\u6587\u521B\u56ED\u533A2025\u5E74\u5EA6\u8003\u6838\u5DE5\u4F5C\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u7EC4\u7EC7\u9886\u5BFC \u7531\u533A\u79D1\u6280\u7ECF\u6D4E\u59D4\u7275\u5934\uFF0C\u533A\u79D1\u6280\u7ECF\u6D4E\u59D4\u515A\u7EC4\u4E66\u8BB0\u3001\u4E3B\u4EFB\u62C5\u4EFB\u7EC4\u957F\uFF0C\u533A\u79D1\u6280\u7ECF\u6D4E\u59D4\u526F\u4E3B\u4EFB\u62C5\u4EFB\u526F\u7EC4\u957F\uFF0C\u533A\u53D1\u5C55\u6539\u9769\u59D4\u3001\u533A\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/176/3452.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-06-18_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C55\u6768\u6D66\u533A\u5E02\u7EA7\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A2025\u5E74\u5EA6\u8003\u6838\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-06-18_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C55\u6768\u6D66\u533A\u5E02\u7EA7\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A2025\u5E74\u5EA6\u8003\u6838\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-06-18_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C55\u6768\u6D66\u533A\u5E02\u7EA7\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A2025\u5E74\u5EA6\u8003\u6838\u7684\u901A\u77E5/original.html",
        hash: "1da0c839bd1d85cfafe9d002b8c794b94c01aad39b5022c336f409c8dbd84526",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-6a2150f6",
        title: "\u5173\u4E8E\u7EC4\u7EC7\u4E13\u5229\u65E0\u6548\u5BA3\u544A\u8BF7\u6C42\u53E3\u5934\u5BA1\u7406\u65C1\u542C\u6D3B\u52A8\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-06-08",
        effective_date: "",
        deadline: "2026-06-10",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u8FDB\u4E00\u6B65\u589E\u5F3A\u5E7F\u5927\u521B\u65B0\u4E3B\u4F53\u548C\u793E\u4F1A\u516C\u4F17\u7684\u77E5\u8BC6\u4EA7\u6743\u4FDD\u62A4\u610F\u8BC6\uFF0C\u56FD\u5BB6\u77E5\u8BC6\u4EA7\u6743\u5C40\u4E13\u5229\u5C40\u590D\u5BA1\u548C\u65E0\u6548\u5BA1\u7406\u90E8\u5C06\u4E8E\u7B2C\u5341\u4E8C\u5C4A\u4E2D\u56FD\uFF08\u4E0A\u6D77\uFF09\u56FD\u9645\u6280\u672F\u8FDB\u51FA\u53E3\u4EA4\u6613\u4F1A\uFF08\u4EE5\u4E0B\u7B80\u79F0\u201C\u4E0A\u4EA4\u4F1A\u201D\uFF09\u671F\u95F4\uFF0C\u516C\u5F00\u5BA1\u7406\u201C\u4E00\u79CD\u7528\u4E8E\u5316\u5DE5\u50A8\u6599\u6876\u7684\u8FDE\u63A5\u7EC4\u4EF6\u201D\uFF08\u4E13\u5229\u53F7\uFF1A201920277510.7\uFF09\u4E13\u5229\u65E0\u6548\u5BA3\u544A\u8BF7\u6C42\u3002\u65F6\u95F4\u4E3A2026\u5E746\u670813\u65E5\uFF08\u661F\u671F\u516D\uFF09\u4E0A\u53489\uFF1A30\uFF0C\u5730\u70B9\u4E3A\u4E0A\u6D77\u5E02\u6D66\u4E1C\u65B0\u533A\u535A\u6210\u8DEF850\u53F7\u4E0A\u6D77\u4E16\u535A\u5C55\u89C8\u99861B\u4F1A\u8BAE\u5BA4\u3002\u6B22\u8FCE\u76F8\u5173\u4E13\u4E1A\u4EBA\u58EB\u62A5\u540D\u53C2\u52A0\u65C1\u542C\uFF0C\u5E76\u8BF7\u4E8E2026\u5E746\u670810\u65E5\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20260608/dab2b881a20b47cfad8c22137fcd6c53.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-06-08_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u7EC4\u7EC7\u4E13\u5229\u65E0\u6548\u5BA3\u544A\u8BF7\u6C42\u53E3\u5934\u5BA1\u7406\u65C1\u542C\u6D3B\u52A8\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-06-08_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u7EC4\u7EC7\u4E13\u5229\u65E0\u6548\u5BA3\u544A\u8BF7\u6C42\u53E3\u5934\u5BA1\u7406\u65C1\u542C\u6D3B\u52A8\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-06-08_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u7EC4\u7EC7\u4E13\u5229\u65E0\u6548\u5BA3\u544A\u8BF7\u6C42\u53E3\u5934\u5BA1\u7406\u65C1\u542C\u6D3B\u52A8\u7684\u901A\u77E5/original.html",
        hash: "6a2150f60e4809dc50416685eef2b7cc7367deda5e99a1be1ae212dda82d9a99",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-354b3715",
        title: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u3001\u4E0A\u6D77\u5E02\u901A\u4FE1\u7BA1\u7406\u5C40\u5173\u4E8E\u5F81\u96C6\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "\u53D1\u6539\u6570\u636E\u30142023\u30151779\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u7B97\u529B/\u7AEF\u4FA7"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-06-05",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u76F8\u5173\u5355\u4F4D\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u5173\u4E8E\u6DF1\u5165\u5B9E\u65BD\u201C\u4E1C\u6570\u897F\u7B97\u201D\u5DE5\u7A0B \u52A0\u5FEB\u6784\u5EFA\u5168\u56FD\u4E00\u4F53\u5316\u7B97\u529B\u7F51\u7684\u5B9E\u65BD\u610F\u89C1\u300B\uFF08\u53D1\u6539\u6570\u636E\u30142023\u30151779\u53F7\uFF09\u3001\u300A\u5173\u4E8E\u5F00\u5C55\u666E\u60E0\u7B97\u529B\u8D4B\u80FD\u4E2D\u5C0F\u4F01\u4E1A\u53D1\u5C55\u4E13\u9879\u884C\u52A8\u7684\u901A\u77E5\u300B\uFF08\u5DE5\u4FE1\u5385\u901A\u4FE1\u30142026\u301514\u53F7\uFF09\uFF0C\u52A0\u5FEB\u4E0A\u6D77\u5E02\u56FD\u5BB6\u6570\u5B57\u7ECF\u6D4E\u521B\u65B0\u53D1\u5C55\u8BD5\u9A8C\u533A\u5EFA\u8BBE\uFF0C\u63D0\u5347\u4E0A\u6D77\u5E02\u7B97\u529B\u76D1\u6D4B\u8C03\u5EA6\u5E73\u53F0\u4E0E\u957F\u4E09\u89D2\uFF08\u4E0A\u6D77\uFF09\u7B97\u529B\u4E92\u8054\u4E92\u901A\u5E73\u53F0\uFF08\u4EE5\u4E0B\u5747\u7B80\u79F0\u5E73\u53F0\uFF09\u6838\u5FC3\u80FD\u529B\uFF0C\u63A8\u52A8\u672C\u5E02\u7B97\u529B\u8D44\u6E90\u4E92\u8054\u4E92\u901A\u3001\u9AD8\u6548\u8C03\u5EA6\u3001\u666E\u60E0\u5E94\u7528\u4E0E\u4EA7\u4E1A\u534F\u540C\uFF0C\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u3001\u4E0A\u6D77\u5E02\u901A\u4FE1\u7BA1\u7406\u5C40\u73B0\u9762\u5411\u793E\u4F1A\u516C\u5F00\u5F81\u2026",
        source_url: "https://sdb.sh.gov.cn/zcwj/zcwj/20260605/da80be4fd75043c3989614d645e99c75.html",
        source_name: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-06-05_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u3001\u4E0A\u6D77\u5E02\u901A\u4FE1\u7BA1\u7406\u5C40\u5173\u4E8E\u5F81\u96C6\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-06-05_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u3001\u4E0A\u6D77\u5E02\u901A\u4FE1\u7BA1\u7406\u5C40\u5173\u4E8E\u5F81\u96C6\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-06-05_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u3001\u4E0A\u6D77\u5E02\u901A\u4FE1\u7BA1\u7406\u5C40\u5173\u4E8E\u5F81\u96C6\u7B2C\u4E00\u6279\u7B97\u529B\u751F\u6001\u5408\u4F5C\u4F19\u4F34\u7684\u901A\u77E5/original.html",
        hash: "354b3715f2e013bfbf865e4a69064fec304221b417851e21761ed39ec00a0dcc",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-df66d6fe",
        title: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u5173\u4E8E2026\u5E74\u4E0A\u6D77\u5E02\u5730\u7406\u6807\u5FD7\u4FDD\u62A4\u5DE5\u7A0B\u5EFA\u8BBE\u9879\u76EE\u5B9E\u65BD\u540D\u5355\u7684\u516C\u793A",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "\u6CAA\u77E5\u5C40\u4FDD\u30142026\u30154\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u7EFC\u5408"
        ],
        business_line: [],
        publish_date: "2026-06-02",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u6839\u636E\u300A\u5173\u4E8E\u5F00\u5C552026\u5E74\u4E0A\u6D77\u5E02\u5730\u7406\u6807\u5FD7\u4FDD\u62A4\u5DE5\u7A0B\u5EFA\u8BBE\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5\u300B\uFF08\u6CAA\u77E5\u5C40\u4FDD\u30142026\u30154\u53F7\uFF09\u7684\u8981\u6C42\uFF0C\u7ECF\u81EA\u613F\u7533\u62A5\u3001\u6750\u6599\u5BA1\u6838\u3001\u4E13\u5BB6\u8BC4\u5BA1\uFF0C\u62DF\u5B9A\u201C\u91D1\u5C71\u87E0\u6843\u201D\u7B495\u4EF6\u5730\u7406\u6807\u5FD7\u5B9E\u65BD2026\u5E74\u4E0A\u6D77\u5E02\u5730\u7406\u6807\u5FD7\u4FDD\u62A4\u5DE5\u7A0B\u5EFA\u8BBE\u9879\u76EE\uFF0C\u73B0\u5C06\u540D\u5355\u4E88\u4EE5\u516C\u793A\uFF08\u8BE6\u89C1\u9644\u4EF6\uFF09\uFF0C\u516C\u793A\u671F\u4E3A5\u4E2A\u5DE5\u4F5C\u65E5\uFF082026\u5E746\u67083\u65E5\u81F32026\u5E746\u670810\u65E5\uFF09\u3002 \u516C\u793A\u671F\u95F4\uFF0C\u5982\u5BF9\u516C\u793A\u540D\u5355\u6709\u4E0D\u540C\u610F\u89C1\uFF0C\u53EF\u4EE5\u901A\u8FC7\u4F20\u771F\u3001\u7535\u5B50\u90AE\u4EF6\u3001\u4FE1\u4EF6\u7B49\u5F62\u5F0F\u5411\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u77E5\u8BC6\u4EA7\u6743\u4FDD\u62A4\u5904\u53CD\u6620\u3002\u53CD\u6620\u60C5\u51B5\u9700\u5BA2\u89C2\u771F\u5B9E\uFF0C\u4EE5\u5355\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20260602/009d871b2acb45a3887b9bc0eaaa4670.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-06-02_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u5173\u4E8E2026\u5E74\u4E0A\u6D77\u5E02\u5730\u7406\u6807\u5FD7\u4FDD\u62A4\u5DE5\u7A0B\u5EFA\u8BBE\u9879\u76EE\u5B9E\u65BD\u540D\u5355\u7684\u516C\u793A",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-06-02_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u5173\u4E8E2026\u5E74\u4E0A\u6D77\u5E02\u5730\u7406\u6807\u5FD7\u4FDD\u62A4\u5DE5\u7A0B\u5EFA\u8BBE\u9879\u76EE\u5B9E\u65BD\u540D\u5355\u7684\u516C\u793A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-06-02_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u5173\u4E8E2026\u5E74\u4E0A\u6D77\u5E02\u5730\u7406\u6807\u5FD7\u4FDD\u62A4\u5DE5\u7A0B\u5EFA\u8BBE\u9879\u76EE\u5B9E\u65BD\u540D\u5355\u7684\u516C\u793A/original.html",
        hash: "df66d6fe182e94385fd2a7d67bb0e17bc1d820deaaf359631bd320757124fb52",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-7add38ca",
        title: "\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u4E0A\u6D77\u5206\u8D5B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-05-26",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u5404\u533A\u4EBA\u6C11\u653F\u5E9C\u3001\u5404\u76F8\u5173\u5355\u4F4D\uFF1A \u4E3A\u63A8\u8FDB\u843D\u5B9E\u300A\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u4E09\u5E74\u884C\u52A8\u8BA1\u5212\uFF082024\u20142026\u5E74\uFF09\u300B\uFF0C\u5145\u5206\u53D1\u6325\u6570\u636E\u8981\u7D20\u4E58\u6570\u6548\u5E94\uFF0C\u8D4B\u80FD\u7ECF\u6D4E\u793E\u4F1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C\u52A9\u529B\u4E0A\u6D77\u6253\u9020\u56FD\u9645\u6570\u5B57\u4E4B\u90FD\uFF0C\u6839\u636E\u56FD\u5BB6\u6570\u636E\u5C40\u7B4920\u90E8\u95E8\u300A\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u7684\u901A\u77E5\u300B\u90E8\u7F72\uFF0C\u6211\u5E02\u51B3\u5B9A\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u4E0A\u6D77\u5206\u8D5B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u201C\u4E0A\u6D77\u5206\u8D5B\u201D\uFF09\uFF0C\u73B0\u5C06\u6709\u5173\u5B89\u6392\u901A\u77E5\u5982\u4E0B\u3002 \u4E00\u3001\u5927\u8D5B\u540D\u79F0 2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u4E0A\u6D77\u5206\u8D5B \u4E8C\u3001\u5927\u8D5B\u4E3B\u9898 \u6570\u636E\u8D4B\u80FD \u4E58\u6570\u800C\u4E0A \u4E09\u3001\u7EC4\u7EC7\u7ED3\u2026",
        source_url: "https://sdb.sh.gov.cn/gsgg/20260526/6ddc4afc1c294dda9d3af3e79a6faadc.html",
        source_name: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-05-26_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u4E0A\u6D77\u5206\u8D5B\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-05-26_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u4E0A\u6D77\u5206\u8D5B\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-05-26_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u5173\u4E8E\u4E3E\u529E2026\u5E74\u201C\u6570\u636E\u8981\u7D20\xD7\u201D\u5927\u8D5B\u4E0A\u6D77\u5206\u8D5B\u7684\u901A\u77E5/original.html",
        hash: "7add38ca0a9a1b8c999fd2c42a54eb7ce5458c6b9a7a3df04bb4825232d14dc1",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-7623a255",
        title: "\u5173\u4E8E\u5EF6\u957F\u7533\u62A52026\u5E74\u4E0A\u6D77\u5E02\u6D89\u5916\u77E5\u8BC6\u4EA7\u6743\u4FDD\u62A4\u4EBA\u624D\u57F9\u80B2\u9879\u76EE\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u4EBA\u624D"
        ],
        business_line: [],
        publish_date: "2026-05-08",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6211\u5C40\u4E8E2026\u5E744\u670817\u65E5\u53D1\u5E03\u4E86\u300A\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u4E0A\u6D77\u5E02\u6D89\u5916\u77E5\u8BC6\u4EA7\u6743\u4FDD\u62A4\u4EBA\u624D\u57F9\u80B2\u9879\u76EE\u7533\u62A5\u7684\u901A\u77E5\u300B\uFF0C\u4E3A\u8FDB\u4E00\u6B65\u505A\u597D\u6D89\u5916\u77E5\u8BC6\u4EA7\u6743\u4EBA\u624D\u57F9\u80B2\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\uFF0C\u7ECF\u7814\u7A76\u51B3\u5B9A\u5EF6\u957F\u672C\u6B21\u9879\u76EE\u7684\u7533\u62A5\u622A\u6B62\u65F6\u95F4\u3002 \u8BF7\u7533\u62A5\u5355\u4F4D\u4E8E2026\u5E745\u670822\u65E5\u524D\u5C06\u76D6\u6709\u7533\u62A5\u5355\u4F4D\u516C\u7AE0\u53CA\u5176\u6CD5\u5B9A\u4EE3\u8868\u4EBA\u7B7E\u5B57\u7684\u300A\u4E0A\u6D77\u5E02\u6D89\u5916\u77E5\u8BC6\u4EA7\u6743\u4FDD\u62A4\u4EBA\u624D\u57F9\u80B2\u9879\u76EE\u7533\u62A5\u4E66\u300B\u53CA\u76F8\u5173\u8BC1\u660E\u6750\u6599\uFF0C\u4EE5\u7EB8\u8D28\u4EF6\uFF08\u4E00\u5F0F3\u4EFD\uFF09\u62A5\u9001\u81F3\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\uFF0C\u6216\u901A\u8FC7\u201C\u4E00\u7F51\u901A\u529E\u201D\u5E73\u53F0\u201C\u968F\u7533\u5151\u201D\u4E13\u533A\u641C\u7D22\u201C2026\u5E74\u4E0A\u6D77\u5E02\u6D89\u5916\u77E5\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20260508/a8200f6ceca74d84ae811925fe9e334a.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-05-08_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u5EF6\u957F\u7533\u62A52026\u5E74\u4E0A\u6D77\u5E02\u6D89\u5916\u77E5\u8BC6\u4EA7\u6743\u4FDD\u62A4\u4EBA\u624D\u57F9\u80B2\u9879\u76EE\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-05-08_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u5EF6\u957F\u7533\u62A52026\u5E74\u4E0A\u6D77\u5E02\u6D89\u5916\u77E5\u8BC6\u4EA7\u6743\u4FDD\u62A4\u4EBA\u624D\u57F9\u80B2\u9879\u76EE\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-05-08_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u5EF6\u957F\u7533\u62A52026\u5E74\u4E0A\u6D77\u5E02\u6D89\u5916\u77E5\u8BC6\u4EA7\u6743\u4FDD\u62A4\u4EBA\u624D\u57F9\u80B2\u9879\u76EE\u7684\u901A\u77E5/original.html",
        hash: "7623a2555ada35f832dfd3576342c0e8c171b2efc1a5731fb97f40e325be4709",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-60fd640c",
        title: "\u4E0A\u6D77\u5E02\u7ECF\u6D4E\u4FE1\u606F\u5316\u59D4\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u201C\u4EBA\u5DE5\u667A\u80FD+\u201D\u53CA\u79D1\u5B66\u667A\u80FD\u201C\u767E\u56E2\u767E\u9879\u201D\u9879\u76EE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u653F\u5E9C\xB7\u653F\u7B56\u641C\u7D22",
        doc_number: "\u6CAA\u7ECF\u4FE1\u667A2026255",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u7F51\u4FE1"
        ],
        business_line: [],
        publish_date: "2026-05-08",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "",
        source_url: "https://www.shanghai.gov.cn/zhengce/detail?siteId=0020&businessId=de819b5e109141aa898ead1a55e5aa49",
        source_name: "\u4E0A\u6D77\u5E02\u653F\u5E9C\xB7\u653F\u7B56\u641C\u7D22",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-01-01_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4EBA\u5DE5\u667A\u80FD+\u767E\u56E2\u767E\u9879\u7533\u62A5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-01-01_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4EBA\u5DE5\u667A\u80FD+\u767E\u56E2\u767E\u9879\u7533\u62A5/content_v2.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-01-01_\u4E0A\u6D77\u5E02\u7ECF\u4FE1\u59D4_\u4EBA\u5DE5\u667A\u80FD+\u767E\u56E2\u767E\u9879\u7533\u62A5/original.html",
        hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        version: "v2",
        first_seen: "2026-01-01",
        imported_at: "2026-11-12",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-6d16c343",
        title: "\u4E2D\u5171\u4E2D\u592E\u653F\u6CBB\u5C40\u53EC\u5F00\u4F1A\u8BAE \u5206\u6790\u7814\u7A76\u5F53\u524D\u7ECF\u6D4E\u5F62\u52BF\u548C\u7ECF\u6D4E\u5DE5\u4F5C \u4E2D\u5171\u4E2D\u592E\u603B\u4E66\u8BB0\u4E60\u8FD1\u5E73\u4E3B\u6301\u4F1A\u8BAE",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u4F1A\u8BAE\u516C\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u7B97\u529B/\u7AEF\u4FA7"
        ],
        business_line: [],
        publish_date: "2026-04-28",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4E2D\u5171\u4E2D\u592E\u653F\u6CBB\u5C404\u670828\u65E5\u53EC\u5F00\u4F1A\u8BAE\uFF0C\u5206\u6790\u7814\u7A76\u5F53\u524D\u7ECF\u6D4E\u5F62\u52BF\u548C\u7ECF\u6D4E\u5DE5\u4F5C\u3002\u4E2D\u5171\u4E2D\u592E\u603B\u4E66\u8BB0\u4E60\u8FD1\u5E73\u4E3B\u6301\u4F1A\u8BAE\u3002",
        source_url: "https://www.gov.cn/yaowen/liebiao/202604/content_7067187.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-04-28_\u515A\u4E2D\u592E_\u653F\u6CBB\u5C40\u4F1A\u8BAE\u7ECF\u6D4E\u5F62\u52BF",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-04-28_\u515A\u4E2D\u592E_\u653F\u6CBB\u5C40\u4F1A\u8BAE\u7ECF\u6D4E\u5F62\u52BF/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-04-28_\u515A\u4E2D\u592E_\u653F\u6CBB\u5C40\u4F1A\u8BAE\u7ECF\u6D4E\u5F62\u52BF/original.html",
        hash: "6d16c3436b1989e81484bb4e472e59a2da9775f1a0f0deecf0ba516423d74b10",
        version: "v1",
        first_seen: "2026-04-28",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "SH-2026-9d4d28d9",
        title: "\u5173\u4E8E\u5F00\u5C55\u7B2C\u4E94\u6279\u516C\u5171\u6570\u636E\u201C\u8DD1\u8D77\u6765\u201D\u793A\u8303\u573A\u666F\u5EFA\u8BBE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-03-24",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u6DF1\u5165\u8D2F\u5F7B\u843D\u5B9E\u56FD\u5BB6\u6570\u636E\u5C40\u5173\u4E8E\u5F00\u5C55\u516C\u5171\u6570\u636E\u201C\u8DD1\u8D77\u6765\u201D\u793A\u8303\u573A\u666F\u7684\u5DE5\u4F5C\u90E8\u7F72\uFF0C\u6DF1\u5316\u516C\u5171\u6570\u636E\u8D44\u6E90\u5F00\u53D1\u5229\u7528\uFF0C\u52A0\u5FEB\u5EFA\u7ACB\u8986\u76D6\u573A\u666F\u5F81\u96C6\u3001\u8054\u5408\u8C0B\u5212\u3001\u57F9\u80B2\u5B75\u5316\u548C\u53D1\u5E03\u63A8\u5E7F\u7684\u5168\u6D41\u7A0B\u57F9\u80B2\u673A\u5236\uFF0C\u73B0\u7EC4\u7EC7\u5F00\u5C55\u7B2C\u4E94\u6279\u516C\u5171\u6570\u636E\u201C\u8DD1\u8D77\u6765\u201D\u793A\u8303\u573A\u666F\u7533\u62A5\u9074\u9009\u5DE5\u4F5C\u3002\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u7533\u62A5\u4E3B\u4F53 \u672C\u6B21\u7533\u62A5\u9762\u5411\u4EE5\u4E0B\u4E09\u7C7B\u4E3B\u4F53\u5F00\u653E\uFF0C\u7531\u7275\u5934\u7533\u62A5\u5355\u4F4D\u76F4\u63A5\u5411\u6211\u5C40\u62A5\u9001\u6750\u6599\uFF1A \uFF08\u4E00\uFF09\u5E02\u7EA7\u884C\u4E1A\u4E3B\u7BA1\u90E8\u95E8\u3002\u7ED3\u5408\u81EA\u8EAB\u4E1A\u52A1\u9700\u6C42\uFF0C\u7EC4\u7EC7\u6570\u5546\u3001\u6570\u636E\u670D\u52A1\u673A\u6784\u7B49\u5E02\u573A\u4E3B\u4F53\u8054\u5408\u7533\u62A5\u3002 \uFF08\u4E8C\uFF09\u5404\u533A\u6570\u636E\u5C40\u3002\u7ED3\u2026",
        source_url: "https://sdb.sh.gov.cn/gsgg/20260324/e987ab805d5e4de7852b5892510d2d27.html",
        source_name: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-03-24_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u5173\u4E8E\u5F00\u5C55\u7B2C\u4E94\u6279\u516C\u5171\u6570\u636E\u201C\u8DD1\u8D77\u6765\u201D\u793A\u8303\u573A\u666F\u5EFA\u8BBE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-03-24_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u5173\u4E8E\u5F00\u5C55\u7B2C\u4E94\u6279\u516C\u5171\u6570\u636E\u201C\u8DD1\u8D77\u6765\u201D\u793A\u8303\u573A\u666F\u5EFA\u8BBE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-03-24_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u5173\u4E8E\u5F00\u5C55\u7B2C\u4E94\u6279\u516C\u5171\u6570\u636E\u201C\u8DD1\u8D77\u6765\u201D\u793A\u8303\u573A\u666F\u5EFA\u8BBE\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5/original.html",
        hash: "9d4d28d91f80bbb09795a145fa4f0545a78ef09d0c3647cb3830e4de86625761",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-7c7f401a",
        title: "\u5173\u4E8E\u516C\u5E032025\u5E74\u4E0A\u6D77\u5E02\u4E13\u5229\u5BFC\u822A\u9879\u76EE\u9A8C\u6536\u7ED3\u679C\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u6807\u51C6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u6570\u636E"
        ],
        publish_date: "2026-03-24",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u5404\u533A\u77E5\u8BC6\u4EA7\u6743\u5C40\uFF0C\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\u300B\u76F8\u5173\u89C4\u5B9A\uFF0C\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40\u7EC4\u7EC7\u5F00\u5C55\u4E862025\u5E74\u4E0A\u6D77\u5E02\u4E13\u5229\u5BFC\u822A\u9879\u76EE\u9A8C\u6536\u5DE5\u4F5C\u3002\u7ECF\u4E13\u5BB6\u8BC4\u5BA1\u3001\u7F51\u4E0A\u516C\u793A\u7B49\u7A0B\u5E8F\uFF0C\u786E\u5B9A\u4E0A\u6D77\u5E02\u533B\u7597\u673A\u5668\u4EBA\u4EA7\u4E1A\u7B4922\u4E2A\u4EA7\u4E1A\u89C4\u5212\u7C7B\u4E13\u5229\u5BFC\u822A\u9879\u76EE\u4EE5\u53CA\u5B81\u5FB7\u65F6\u4EE3\uFF08\u4E0A\u6D77\uFF09\u667A\u80FD\u79D1\u6280\u6709\u9650\u516C\u53F8\u7B4917\u5BB6\u5355\u4F4D\u627F\u62C5\u7684\u4F01\u4E1A\u7ECF\u8425\u4E0E\u7814\u53D1\u6D3B\u52A8\u7C7B\u4E13\u5229\u5BFC\u822A\u9879\u76EE\u901A\u8FC7\u9A8C\u6536\uFF0C\u73B0\u4E88\u516C\u5E03\uFF08\u89C1\u9644\u4EF6\uFF09\u3002 \u9F13\u52B1\u5404\u9879\u76EE\u627F\u62C5\u5355\u4F4D\u5728\u786E\u4FDD\u4EA7\u4E1A\u6570\u636E\u5B89\u5168\u7684\u57FA\u7840\u4E0A\uFF0C\u767B\u9646\u56FD\u5BB6\u4E13\u5229\u5BFC\u822A\u7EFC\u5408\u670D\u52A1\u5E73\u53F0\uFF08\u7F51\u5740\uFF1Awww.patent\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20260324/2378a9c5a69b4c3dbf008c474dad41ea.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-03-24_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u516C\u5E032025\u5E74\u4E0A\u6D77\u5E02\u4E13\u5229\u5BFC\u822A\u9879\u76EE\u9A8C\u6536\u7ED3\u679C\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-03-24_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u516C\u5E032025\u5E74\u4E0A\u6D77\u5E02\u4E13\u5229\u5BFC\u822A\u9879\u76EE\u9A8C\u6536\u7ED3\u679C\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2026-03-24_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E\u516C\u5E032025\u5E74\u4E0A\u6D77\u5E02\u4E13\u5229\u5BFC\u822A\u9879\u76EE\u9A8C\u6536\u7ED3\u679C\u7684\u901A\u77E5/original.html",
        hash: "7c7f401afe1608cb6f33b17a2151083f10870c62ae17d9b08f9f5e874e34d616",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-38da22e2",
        title: "\u5173\u4E8E2025\u5E74\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u8BA1\u5212\u6267\u884C\u60C5\u51B5\u4E0E2026\u5E74\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u8BA1\u5212\u8349\u6848\u7684\u62A5\u544A",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u8BA1\u5212\u62A5\u544A",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u672C\u4F53"
        ],
        publish_date: "2026-03-14",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u53D7\u56FD\u52A1\u9662\u59D4\u6258\uFF0C\u73B0\u5C062025\u5E74\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u8BA1\u5212\u6267\u884C\u60C5\u51B5\u4E0E2026\u5E74\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u8BA1\u5212\u8349\u6848\u63D0\u8BF7\u5341\u56DB\u5C4A\u5168\u56FD\u4EBA\u5927\u56DB\u6B21\u4F1A\u8BAE\u5BA1\u67E5\uFF0C\u5E76\u8BF7\u5168\u56FD\u653F\u534F\u5404\u4F4D\u59D4\u5458\u63D0\u51FA\u610F\u89C1\u3002",
        source_url: "https://www.gov.cn/yaowen/liebiao/202603/content_7062688.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-14_\u56FD\u5BB6\u53D1\u6539\u59D4_2026\u8BA1\u5212\u62A5\u544A",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-14_\u56FD\u5BB6\u53D1\u6539\u59D4_2026\u8BA1\u5212\u62A5\u544A/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-14_\u56FD\u5BB6\u53D1\u6539\u59D4_2026\u8BA1\u5212\u62A5\u544A/original.html",
        hash: "38da22e269b557e928a635beb259742d344f7927e3655149e6d5f51b540ceecf",
        version: "v1",
        first_seen: "2026-03-14",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2026-6248714b",
        title: "\u5173\u4E8E2025\u5E74\u4E2D\u592E\u548C\u5730\u65B9\u9884\u7B97\u6267\u884C\u60C5\u51B5\u4E0E2026\u5E74\u4E2D\u592E\u548C\u5730\u65B9\u9884\u7B97\u8349\u6848\u7684\u62A5\u544A",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u9884\u7B97\u62A5\u544A",
        theme: [
          "\u89C4\u5212",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-03-14",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u53D7\u56FD\u52A1\u9662\u59D4\u6258\uFF0C\u73B0\u5C062025\u5E74\u4E2D\u592E\u548C\u5730\u65B9\u9884\u7B97\u6267\u884C\u60C5\u51B5\u4E0E2026\u5E74\u4E2D\u592E\u548C\u5730\u65B9\u9884\u7B97\u8349\u6848\u63D0\u8BF7\u5341\u56DB\u5C4A\u5168\u56FD\u4EBA\u5927\u56DB\u6B21\u4F1A\u8BAE\u5BA1\u67E5\uFF0C\u5E76\u8BF7\u5168\u56FD\u653F\u534F\u5404\u4F4D\u59D4\u5458\u63D0\u51FA\u610F\u89C1\u3002",
        source_url: "https://www.gov.cn/yaowen/liebiao/202603/content_7062689.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-14_\u8D22\u653F\u90E8_2026\u9884\u7B97\u62A5\u544A",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-14_\u8D22\u653F\u90E8_2026\u9884\u7B97\u62A5\u544A/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-14_\u8D22\u653F\u90E8_2026\u9884\u7B97\u62A5\u544A/original.html",
        hash: "6248714bef754e24c16103d1a0405222d14425e693fbe5406ee09f7381b5189a",
        version: "v1",
        first_seen: "2026-03-14",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "DIST-2026-dce31840",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\u300B\uFF082026\u7248\uFF09\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF20266",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u6807\u51C6"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-03-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u76F8\u5173\u90E8\u95E8\u548C\u5355\u4F4D\uFF1A \u4E3A\u89C4\u8303\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\uFF0C\u66F4\u597D\u7684\u6307\u5BFC\u4F01\u4E1A\u7F16\u5236\u7533\u8BF7\u548C\u8BC4\u4EF7\u6750\u6599\uFF0C\u6211\u59D4\u6839\u636E\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u6768\u5546\u52A1\u59D4\u89C4\u30142021\u30153\u53F7\uFF09\u6587\u7684\u76F8\u5173\u89C4\u5B9A\uFF0C\u6839\u636E\u672C\u533A\u7684\u5B9E\u9645\u60C5\u51B5\uFF0C\u5728\u4E0A\u4E00\u5E74\u5EA6\u6750\u6599\u57FA\u7840\u4E0A\u4E88\u4EE5\u8865\u5145\u5B8C\u5584\u540E\uFF0C\u6B63\u5F0F\u5370\u53D1\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\u300B(2026\u7248\uFF09\uFF0C\u8BF7\u76F8\u5173\u90E8\u95E8\u548C\u5355\u4F4D\u53C2\u7167\u6267\u884C\u3002 \u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u79D1\u6280\u548C\u7ECF\u6D4E\u59D4\u5458\u4F1A 2026\u5E743\u670813\u65E5 \u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357 (2026\u7248\uFF09 \u53C2\u4E0E\u6768\u6D66\u533A\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/78/2166.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-03-13_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\u300B\uFF082026\u7248\uFF09\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-03-13_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\u300B\uFF082026\u7248\uFF09\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-03-13_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\u300B\uFF082026\u7248\uFF09\u7684\u901A\u77E5/original.html",
        hash: "dce31840f9284040a8d7bf9d4fb56b94e65fb0ea9d4919a67dee792a7d32af52",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-9ba153c2",
        title: "\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\u89C4\u5212\u7EB2\u8981",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212\u7EB2\u8981",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u6570\u636E"
        ],
        publish_date: "2026-03-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\uFF082026\uFF0D2030\u5E74\uFF09\u89C4\u5212\u7EB2\u8981\uFF0C\u6839\u636E\u300A\u4E2D\u5171\u4E2D\u592E\u5173\u4E8E\u5236\u5B9A\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\u89C4\u5212\u7684\u5EFA\u8BAE\u300B\u7F16\u5236\uFF0C\u4E3B\u8981\u9610\u660E\u56FD\u5BB6\u6218\u7565\u610F\u56FE\uFF0C\u660E\u786E\u653F\u5E9C\u5DE5\u4F5C\u91CD\u70B9\uFF0C\u5F15\u5BFC\u89C4\u8303\u793E\u4F1A\u4E3B\u4F53\u884C\u4E3A\uFF0C\u662F\u201C\u5341\u4E94\u4E94\u201D\u65F6\u671F\u6211\u56FD\u5168\u9762\u5EFA\u8BBE\u793E\u4F1A\u4E3B\u4E49\u73B0\u4EE3\u5316\u56FD\u5BB6\u7684\u5B8F\u4F1F\u84DD\u56FE\uFF0C\u662F\u5168\u56FD\u5404\u65CF\u4EBA\u6C11\u5171\u540C\u7684\u884C\u52A8\u7EB2\u9886\u3002",
        source_url: "https://www.gov.cn/yaowen/liebiao/202603/content_7062633.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-13_\u5168\u56FD\u4EBA\u5927_\u5341\u4E94\u4E94\u89C4\u5212\u7EB2\u8981",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-13_\u5168\u56FD\u4EBA\u5927_\u5341\u4E94\u4E94\u89C4\u5212\u7EB2\u8981/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-13_\u5168\u56FD\u4EBA\u5927_\u5341\u4E94\u4E94\u89C4\u5212\u7EB2\u8981/original.html",
        hash: "9ba153c2694c1253c6802737f292c4e57d8aabb777143929094b414b97035dda",
        version: "v1",
        first_seen: "2026-03-13",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2026-9c443657",
        title: "\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2026-03-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "2025\u5E74\u662F\u5F88\u4E0D\u5E73\u51E1\u7684\u4E00\u5E74\u3002\u515A\u7684\u4E8C\u5341\u5C4A\u56DB\u4E2D\u5168\u4F1A\u80DC\u5229\u53EC\u5F00\uFF0C\u64D8\u753B\u4E86\u672A\u6765\u4E94\u5E74\u6211\u56FD\u53D1\u5C55\u7684\u5B8F\u4F1F\u84DD\u56FE\u3002\u6211\u4EEC\u9686\u91CD\u7EAA\u5FF5\u4E2D\u56FD\u4EBA\u6C11\u6297\u65E5\u6218\u4E89\u66A8\u4E16\u754C\u53CD\u6CD5\u897F\u65AF\u6218\u4E89\u80DC\u522980\u5468\u5E74\uFF0C\u8BBE\u7ACB\u53F0\u6E7E\u5149\u590D\u7EAA\u5FF5\u65E5\uFF0C\u6781\u5927\u632F\u594B\u6C11\u65CF\u7CBE\u795E\u3001\u6FC0\u53D1\u7231\u56FD\u70ED\u60C5\u3001\u51DD\u805A\u594B\u6597\u529B\u91CF\u3002\u9762\u5BF9\u56FD\u5185\u5916\u5F62\u52BF\u6DF1\u523B\u590D\u6742\u7684\u53D8\u5316\uFF0C\u4EE5\u4E60\u8FD1\u5E73\u540C\u5FD7\u4E3A\u6838\u5FC3\u7684\u515A\u4E2D\u592E\u56E2\u7ED3\u5E26\u9886\u5168\u56FD\u5404\u65CF\u4EBA\u6C11\u8FCE\u96BE\u800C\u4E0A\u3001\u594B\u529B\u62FC\u640F\uFF0C\u575A\u5B9A\u4E0D\u79FB\u8D2F\u5F7B\u65B0\u53D1\u5C55\u7406\u5FF5\u3001\u63A8\u52A8\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C\u7EDF\u7B79\u56FD\u5185\u56FD\u9645\u4E24\u4E2A\u5927\u5C40\uFF0C\u5168\u5E74\u7ECF\u6D4E\u793E\u4F1A\u53D1\u5C55\u4E3B\u8981\u76EE\u6807\u4EFB\u52A1\u987A\u5229\u5B8C\u6210\uFF0C\u201C\u5341\u56DB\u4E94\u201D\u5706\u6EE1\u6536\u5B98\uFF0C\u4E2D\u56FD\u5F0F\u73B0\u2026",
        source_url: "https://www.gov.cn/yaowen/liebiao/202603/content_7062625.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-13_\u56FD\u52A1\u9662_2026\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-13_\u56FD\u52A1\u9662_2026\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-03-13_\u56FD\u52A1\u9662_2026\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A/original.html",
        hash: "9c4436577e246e2533a25b8ffd8d0195d78d6289d5960a164a097e0c62404861",
        version: "v1",
        first_seen: "2026-03-13",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "DIST-2026-14a80bf8",
        title: "\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u548C\u8C03\u6574\u5DE5\u4F5C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF20268",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u6807\u51C6"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-03-13",
        effective_date: "",
        deadline: "2026-06-30",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u76F8\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u6768\u5546\u52A1\u59D4\u89C4\u30142021\u30153\u53F7\uFF09\u548C\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\uFF082026\u7248\uFF09\u300B\uFF08\u6768\u79D1\u7ECF\u30142026\u30156\u53F7\uFF09\uFF0C\u5BF9\u5DF2\u8BA4\u5B9A\u4E14\u671F\u6EE1\u4E24\u5E74\u7684\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u5F00\u5C55\u8BC4\u4EF7\u5DE5\u4F5C\uFF0C\u5E76\u5BF9\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u6240\u5C5E\u4F01\u4E1A\u53D1\u751F\u66F4\u540D\u3001\u91CD\u7EC4\u7B49\u91CD\u5927\u4E8B\u9879\u5F00\u5C55\u8C03\u6574\u5DE5\u4F5C\u3002\u73B0\u5C06\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B: \u4E00\u3001\u8BC4\u4EF7\u5DE5\u4F5C \uFF08\u4E00\uFF09\u8BC4\u4EF7\u8303\u56F4\uFF0829\u5BB6\uFF09 1.2023\u5E74\u53C2\u52A0\u8BC4\u4EF7\u7684\u4F01\u4E1A\uFF0818\u5BB6\uFF09 \u4E0A\u6D77\u65B0\u773C\u5149\u533B\u7597\u5668\u68B0\u80A1\u4EFD\u6709\u9650\u516C\u53F8 \u4E0A\u6D77\u660E\u8BFA\u73AF\u5883\u79D1\u6280\u6709\u9650\u516C\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/78/2193.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-03-13_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u548C\u8C03\u6574\u5DE5\u4F5C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-03-13_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u548C\u8C03\u6574\u5DE5\u4F5C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-03-13_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u548C\u8C03\u6574\u5DE5\u4F5C\u7684\u901A\u77E5/original.html",
        hash: "14a80bf89541dd29673fdbfeecb5cac0239127dcfcc72d6f221850229f83aadc",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2026-acb3bca8",
        title: "\u5173\u4E8E2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u4FE1\u606F\u516C\u5171\u670D\u52A1\u7F51\u70B9\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u7F51\u4FE1"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-03-10",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u8FDB\u4E00\u6B65\u5B8C\u5584\u672C\u5E02\u77E5\u8BC6\u4EA7\u6743\u516C\u5171\u670D\u52A1\u4F53\u7CFB\uFF0C\u6839\u636E\u56FD\u5BB6\u77E5\u8BC6\u4EA7\u6743\u5C40\u300A\u56FD\u5BB6\u77E5\u8BC6\u4EA7\u6743\u4FE1\u606F\u516C\u5171\u670D\u52A1\u7F51\u70B9\u5907\u6848\u5B9E\u65BD\u529E\u6CD5\uFF08\u4FEE\u8BA2\uFF09\u300B,\u6211\u5C40\u62DF\u7EC4\u7EC7\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u4FE1\u606F\u516C\u5171\u670D\u52A1\u7F51\u70B9\u7533\u62A5\u4E0E\u8BA4\u5B9A\u5DE5\u4F5C\u3002\u73B0\u5C06\u6709\u5173\u4E8B\u9879\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u7533\u62A5\u5BF9\u8C61 \u5728\u672C\u5E02\u7ECF\u8425\u7684\u9762\u5411\u521B\u65B0\u521B\u4E1A\u4E3B\u4F53\u548C\u793E\u4F1A\u516C\u4F17\u5F00\u5C55\u77E5\u8BC6\u4EA7\u6743\u4FE1\u606F\u516C\u5171\u670D\u52A1\u7684\u793E\u4F1A\u5316\u4FE1\u606F\u670D\u52A1\u673A\u6784\uFF0C\u5305\u62EC\u9AD8\u6821\u3001\u79D1\u7814\u9662\u6240\u3001\u516C\u5171\u56FE\u4E66\u9986\u3001\u79D1\u6280\u60C5\u62A5\u673A\u6784\u3001\u884C\u4E1A\u7EC4\u7EC7\u3001\u4EA7\u4E1A\u56ED\u533A\u751F\u4EA7\u529B\u4FC3\u8FDB\u673A\u6784\u4EE5\u53CA\u76F8\u5173\u5E02\u573A\u5316\u670D\u52A1\u673A\u6784\u7B49\u3002 \u5DF2\u8BA4\u5B9A\u4E3A\u6280\u672F\u4E0E\u521B\u2026",
        source_url: "https://sipa.sh.gov.cn/tzgg/20260310/bd090b3853154ea981eadceadefbf27d.html",
        source_name: "\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-03-10_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u4FE1\u606F\u516C\u5171\u670D\u52A1\u7F51\u70B9\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-03-10_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u4FE1\u606F\u516C\u5171\u670D\u52A1\u7F51\u70B9\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2026-03-10_\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u5C40_\u5173\u4E8E2026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u77E5\u8BC6\u4EA7\u6743\u4FE1\u606F\u516C\u5171\u670D\u52A1\u7F51\u70B9\u7533\u62A5\u5DE5\u4F5C\u7684\u901A\u77E5/original.html",
        hash: "acb3bca8775da6f6c0309e96df389871a07d647d986e74966fd2399f8f521c37",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-44adb093",
        title: "\u8D77\u8349\u7EC4\u89E3\u8BFB\u300A\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u300B",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u89E3\u8BFB",
        subtype: "\u6743\u5A01\u89E3\u8BFB",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2026-03-07",
        effective_date: "",
        deadline: "",
        status: "\u5DF2\u8BFB",
        priority: 2,
        summary: "\u56FD\u52A1\u9662\u65B0\u95FB\u529E\u516C\u5BA43\u67085\u65E5\u4E3E\u884C\u5439\u98CE\u4F1A\uFF0C\u8BF7\u300A\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u300B\u8D77\u8349\u7EC4\u8D1F\u8D23\u4EBA\u3001\u56FD\u52A1\u9662\u7814\u7A76\u5BA4\u4E3B\u4EFB\u6C88\u4E39\u9633\uFF0C\u300A\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u300B\u8D77\u8349\u7EC4\u6210\u5458\u3001\u56FD\u52A1\u9662\u7814\u7A76\u5BA4\u526F\u4E3B\u4EFB\u9648\u660C\u76DB\u89E3\u8BFB\u300A\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u300B\uFF0C\u5E76\u7B54\u8BB0\u8005\u95EE\u3002",
        source_url: "https://www.gov.cn/zhuanti/2026nztj/2026qglh/yw/202603/content_7061343.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-07_\u4E2D\u56FD\u653F\u5E9C\u7F51_\u8D77\u8349\u7EC4\u89E3\u8BFB\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-07_\u4E2D\u56FD\u653F\u5E9C\u7F51_\u8D77\u8349\u7EC4\u89E3\u8BFB\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-07_\u4E2D\u56FD\u653F\u5E9C\u7F51_\u8D77\u8349\u7EC4\u89E3\u8BFB\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A/original.html",
        hash: "44adb093cfdca6e0a838fd60c112b6e1e24591c2b4a744bd8820a992cc6fa703",
        version: "v1",
        first_seen: "2026-03-07",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2026-4c410c18",
        title: "\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u91CC\u7684\u53D8\u4E0E\u4E0D\u53D8",
        issuer: "\u4EBA\u6C11\u65E5\u62A5",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u89E3\u8BFB",
        subtype: "\u6743\u5A01\u89E3\u8BFB",
        theme: [
          "\u89C4\u5212",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [],
        publish_date: "2026-03-07",
        effective_date: "",
        deadline: "",
        status: "\u5DF2\u8BFB",
        priority: 2,
        summary: "\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u63D0\u51FA\uFF0C\u4ECA\u5E74\u53D1\u5C55\u4E3B\u8981\u9884\u671F\u76EE\u6807\u662F\uFF1A\u7ECF\u6D4E\u589E\u957F4.5%\u20145%\uFF0C\u5728\u5B9E\u9645\u5DE5\u4F5C\u4E2D\u52AA\u529B\u4E89\u53D6\u66F4\u597D\u7ED3\u679C\uFF1B\u57CE\u9547\u8C03\u67E5\u5931\u4E1A\u73875.5%\u5DE6\u53F3\uFF0C\u57CE\u9547\u65B0\u589E\u5C31\u4E1A1200\u4E07\u4EBA\u4EE5\u4E0A\uFF1B\u5C45\u6C11\u6D88\u8D39\u4EF7\u683C\u6DA8\u5E452%\u5DE6\u53F3\uFF1B\u5C45\u6C11\u6536\u5165\u589E\u957F\u548C\u7ECF\u6D4E\u589E\u957F\u540C\u6B65\uFF1B\u56FD\u9645\u6536\u652F\u57FA\u672C\u5E73\u8861\uFF1B\u7CAE\u98DF\u4EA7\u91CF1.4\u4E07\u4EBF\u65A4\u5DE6\u53F3\uFF1B\u5355\u4F4D\u56FD\u5185\u751F\u4EA7\u603B\u503C\u4E8C\u6C27\u5316\u78B3\u6392\u653E\u964D\u4F4E3.8%\u5DE6\u53F3\u3002",
        source_url: "https://www.gov.cn/zhengce/202603/content_7061329.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-07_\u4EBA\u6C11\u65E5\u62A5_\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u91CC\u7684\u53D8\u4E0E\u4E0D\u53D8",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-07_\u4EBA\u6C11\u65E5\u62A5_\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u91CC\u7684\u53D8\u4E0E\u4E0D\u53D8/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-07_\u4EBA\u6C11\u65E5\u62A5_\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u91CC\u7684\u53D8\u4E0E\u4E0D\u53D8/original.html",
        hash: "4c410c18f0654813ae79527d1513f18b4362f7d84d5b41d2696b56a9f7eb4943",
        version: "v1",
        first_seen: "2026-03-07",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2026-4293d154",
        title: "\u4E24\u4F1A\u65B0\u534E\u89E3\u7801\xB7\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u7EB2\u8981\u8349\u6848\u4E28\u628A\u515A\u4E2D\u592E\u64D8\u753B\u7684\u5B8F\u4F1F\u84DD\u56FE\u8F6C\u5316\u4E3A\u52A1\u5B9E\u53EF\u884C\u7684\u65BD\u5DE5\u56FE\u2014\u2014\u56FD\u65B0\u529E\u5439\u98CE\u4F1A\u89E3\u8BFB\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u7EB2\u8981\u8349\u6848",
        issuer: "\u65B0\u534E\u793E",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u89E3\u8BFB",
        subtype: "\u6743\u5A01\u89E3\u8BFB",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u573A\u666F"
        ],
        publish_date: "2026-03-07",
        effective_date: "",
        deadline: "",
        status: "\u5DF2\u8BFB",
        priority: 2,
        summary: "\u9996\u9875 \u6700\u65B0\u64AD\u62A5 \u53D7\u6743\u53D1\u5E03 \u4E24\u4F1A\u76F4\u64AD \u7279\u7A3F\u8BC4\u8BBA \u7279\u522B\u8BBF\u8C08 \u8BFB\u62A5\u544A \u805A\u7126\u5341\u4E94\u4E94 \u6C11\u58F0\u76F4\u901A\u8F66 \u4E24\u4F1A\u70ED\u70B9 \u878D\u5A92\u6C47 \u5F71\u50CF\u96C6 \u591A\u8BED\u79CD",
        source_url: "https://www.news.cn/politics/20260307/cbb4867bf4a04e679486959965b25f22/c.html",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-07_\u65B0\u534E\u793E_\u5341\u4E94\u4E94\u89C4\u5212\u7EB2\u8981\u8349\u6848\u89E3\u8BFB",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-07_\u65B0\u534E\u793E_\u5341\u4E94\u4E94\u89C4\u5212\u7EB2\u8981\u8349\u6848\u89E3\u8BFB/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-07_\u65B0\u534E\u793E_\u5341\u4E94\u4E94\u89C4\u5212\u7EB2\u8981\u8349\u6848\u89E3\u8BFB/original.html",
        hash: "4293d15411bd48aaebe16fc3c8d4adc8ba3ff8cba8ee7a564422f94f2c408c8e",
        version: "v1",
        first_seen: "2026-03-07",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2026-fa4d16c0",
        title: "\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u9996\u63D0\u201C\u6253\u9020\u667A\u80FD\u7ECF\u6D4E\u65B0\u5F62\u6001\u201D",
        issuer: "\u65B0\u534E\u793E",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u89E3\u8BFB",
        subtype: "\u6743\u5A01\u89E3\u8BFB",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2026-03-06",
        effective_date: "",
        deadline: "",
        status: "\u5DF2\u8BFB",
        priority: 2,
        summary: "\u4ECA\u5E74\u7684\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u63D0\u51FA\u201C\u6253\u9020\u667A\u80FD\u7ECF\u6D4E\u65B0\u5F62\u6001\u201D\uFF0C\u8FD9\u662F\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u4E2D\u9996\u6B21\u51FA\u73B0\u8FD9\u4E00\u63D0\u6CD5\u3002",
        source_url: "https://www.gov.cn/zhengce/202603/content_7061119.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-06_\u65B0\u534E\u793E_\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u9996\u63D0\u6253\u9020\u667A\u80FD\u7ECF\u6D4E\u65B0\u5F62\u6001",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-06_\u65B0\u534E\u793E_\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u9996\u63D0\u6253\u9020\u667A\u80FD\u7ECF\u6D4E\u65B0\u5F62\u6001/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2026-03-06_\u65B0\u534E\u793E_\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A\u9996\u63D0\u6253\u9020\u667A\u80FD\u7ECF\u6D4E\u65B0\u5F62\u6001/original.html",
        hash: "fa4d16c092fff3e42b1e15e88d6109e1e1be628910b4f1a6a18bd22a7fb1422a",
        version: "v1",
        first_seen: "2026-03-06",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "DIST-2026-49921e55",
        title: "\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF20265",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-02-28",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u6DF1\u5165\u5B9E\u65BD\u521B\u65B0\u9A71\u52A8\u53D1\u5C55\u6218\u7565\uFF0C\u52A0\u5FEB\u5EFA\u8BBE\u4E0A\u6D77\u56FD\u9645\u79D1\u521B\u4E2D\u5FC3\u91CD\u8981\u627F\u8F7D\u533A\uFF0C\u8FDB\u4E00\u6B65\u53D1\u6325\u5C0F\u5DE8\u4EBA\u4F01\u4E1A\u7684\u6280\u672F\u521B\u65B0\u4E3B\u4F53\u4F5C\u7528\uFF0C\u533A\u79D1\u6280\u7ECF\u6D4E\u59D4\u5C06\u4F1A\u540C\u533A\u5185\u76F8\u5173\u90E8\u95E8\u5BF92024\u5E74\u5EA6\u7ACB\u9879\u7684\u6768\u6D66\u533A\u53CC\u521B\u5C0F\u5DE8\u4EBA\u3001\u79D1\u6280\u5C0F\u5DE8\u4EBA\u4F01\u4E1A\u5F00\u5C55\u9A8C\u6536\u8BC4\u4F30\uFF0C\u73B0\u5C31\u8BC4\u4F30\u5DE5\u4F5C\u901A\u77E5\u5982\u4E0B\uFF1A \u4E00\u3001\u9A8C\u6536\u5BF9\u8C61 2024\u5E74\u5EA6\u7ACB\u9879\u7684\u6768\u6D66\u533A\u53CC\u521B\u5C0F\u5DE8\u4EBA\u3001\u79D1\u6280\u5C0F\u5DE8\u4EBA\u4F01\u4E1A\u3002 \u4E8C\u3001\u63D0\u4EA4\u6750\u6599 \u88C5\u8BA2\u6210\u518C\u7684\u5B8C\u6574\u9A8C\u6536\u6750\u65991\u4EFD\uFF0C\u542B\u300A\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9879\u76EE\u9A8C\u6536\u7533\u8BF7\u8868\u300B\uFF08\u4EE5\u4E0B\u7B80\u79F0\u300A\u7533\u8BF7\u8868\u300B\uFF09\u3001\u300A\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9879\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/61/1659.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-02-28_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-02-28_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-02-28_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5F00\u5C552026\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7684\u901A\u77E5/original.html",
        hash: "49921e5537fdb7ddc72e219d3c4b86d0daa27c2c3bd44d74a7b76e55147fc5f0",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-6fe8a2fc",
        title: "\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u6768\u6D66\u533A\u65B0\u589E\u4EBA\u5DE5\u667A\u80FD\u53CA\u5927\u6570\u636E\uFF08\u4E91\u8BA1\u7B97\uFF09\u4F01\u4E1A\u767B\u8BB0\u5907\u6848\u540D\u5355\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF20263",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u76D1\u7BA1",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2026-02-09",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u201C\u957F\u9633\u79C0\u5E26\u201D\u5728\u7EBF\u65B0\u7ECF\u6D4E\u4EA7\u4E1A\u96C6\u805A\u53D1\u5C55\u82E5\u5E72\u653F\u7B56\u300B\u4E2D\u5173\u4E8E\u201C\u652F\u6301\u4EA7\u4E1A\u96C6\u805A\u53D1\u5C55\u201D\u7B49\u76F8\u5173\u5185\u5BB9\u53CA\u7EC6\u5219\u8981\u6C42\uFF0C\u533A\u79D1\u6280\u7ECF\u6D4E\u59D4\u5B8C\u6210\u4E86\u7EC4\u7EC7\u7533\u62A5\u3001\u6750\u6599\u5BA1\u67E5\u548C\u5BA1\u6838\u7B49\u76F8\u5173\u7A0B\u5E8F\uFF0C\u786E\u5B9A2026\u5E74\u5EA6\u65B0\u589E47\u5BB6\u4F01\u4E1A\u767B\u8BB0\u5907\u6848\u4E3A\u6768\u6D66\u533A\u4EBA\u5DE5\u667A\u80FD\u53CA\u5927\u6570\u636E\uFF08\u4E91\u8BA1\u7B97\uFF09\u4F01\u4E1A\u3002\u73B0\u5C06\u767B\u8BB0\u5907\u6848\u540D\u5355\u4E88\u4EE5\u516C\u5E03\u3002 \u7279\u6B64\u901A\u77E5\u3002 \u9644\u4EF6\uFF1A2026\u5E74\u5EA6\u6768\u6D66\u533A\u65B0\u589E\u4EBA\u5DE5\u667A\u80FD\u53CA\u5927\u6570\u636E\uFF08\u4E91\u8BA1\u7B97\uFF09\u4F01\u4E1A\u767B\u8BB0\u5907\u6848\u540D\u5355 \u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u79D1\u6280\u548C\u7ECF\u6D4E\u59D4\u5458\u4F1A 2026\u5E742\u67089\u65E5",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/41/1408.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-02-09_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u6768\u6D66\u533A\u65B0\u589E\u4EBA\u5DE5\u667A\u80FD\u53CA\u5927\u6570\u636E\uFF08\u4E91\u8BA1\u7B97\uFF09\u4F01\u4E1A\u767B\u8BB0\u5907\u6848\u540D\u5355\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-02-09_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u6768\u6D66\u533A\u65B0\u589E\u4EBA\u5DE5\u667A\u80FD\u53CA\u5927\u6570\u636E\uFF08\u4E91\u8BA1\u7B97\uFF09\u4F01\u4E1A\u767B\u8BB0\u5907\u6848\u540D\u5355\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-02-09_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032026\u5E74\u5EA6\u6768\u6D66\u533A\u65B0\u589E\u4EBA\u5DE5\u667A\u80FD\u53CA\u5927\u6570\u636E\uFF08\u4E91\u8BA1\u7B97\uFF09\u4F01\u4E1A\u767B\u8BB0\u5907\u6848\u540D\u5355\u7684\u901A\u77E5/original.html",
        hash: "6fe8a2fcd1d25acfc8e6da1dffa25999886e13caecaded8bdc8c6c4542f3b0cf",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-15071f46",
        title: "\u5168\u56FD\u79D1\u6280\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u4EAC\u53EC\u5F00 \u4E01\u859B\u7965\u51FA\u5E2D\u4F1A\u8BAE\u5E76\u8BB2\u8BDD",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5DE5\u4F5C\u4F1A\u8BAE",
        theme: [
          "\u89C4\u5212",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [],
        publish_date: "2026-01-26",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u5168\u56FD\u79D1\u6280\u5DE5\u4F5C\u4F1A\u8BAE26\u65E5\u5728\u4EAC\u53EC\u5F00\u3002\u4E2D\u5171\u4E2D\u592E\u653F\u6CBB\u5C40\u5E38\u59D4\u3001\u4E2D\u592E\u79D1\u6280\u59D4\u5458\u4F1A\u4E3B\u4EFB\u4E01\u859B\u7965\u51FA\u5E2D\u4F1A\u8BAE\u5E76\u8BB2\u8BDD\u3002",
        source_url: "https://www.gov.cn/yaowen/liebiao/202601/content_7056134.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-26_\u79D1\u6280\u90E8_\u5168\u56FD\u79D1\u6280\u5DE5\u4F5C\u4F1A\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-26_\u79D1\u6280\u90E8_\u5168\u56FD\u79D1\u6280\u5DE5\u4F5C\u4F1A\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-26_\u79D1\u6280\u90E8_\u5168\u56FD\u79D1\u6280\u5DE5\u4F5C\u4F1A\u8BAE/original.html",
        hash: "15071f4646a71093924f417fef6450525152c5fbc969e612dd23e6cfee8ea1c4",
        version: "v1",
        first_seen: "2026-01-26",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "DIST-2026-803d4390",
        title: "\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u7ACB\u9879\u9879\u76EE\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF20262",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2026-01-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u5B9E\u65BD\u529E\u6CD5\u300B\uFF08\u6768\u79D1\u89C4\u30142022\u30151\u53F7\uFF09\u7684\u8981\u6C42\uFF0C\u6211\u59D4\u5B8C\u6210\u4E862025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9879\u76EE\u53D7\u7406\u3001\u8BC4\u5BA1\u3001\u516C\u793A\u7B49\u76F8\u5173\u7A0B\u5E8F\uFF0C\u73B0\u5C06\u7ACB\u9879\u540D\u5355\u4E88\u4EE5\u516C\u5E03\u3002 \u7279\u6B64\u901A\u77E5\u3002 \u9644\u4EF6\uFF1A2025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u7ACB\u9879\u540D\u5355 \u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u79D1\u6280\u548C\u7ECF\u6D4E\u59D4\u5458\u4F1A 2026\u5E741\u670813\u65E5",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/13/1142.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-01-13_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u7ACB\u9879\u9879\u76EE\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-01-13_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u7ACB\u9879\u9879\u76EE\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-01-13_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u7ACB\u9879\u9879\u76EE\u7684\u901A\u77E5/original.html",
        hash: "803d4390b75d289a8430626701069bb28c8460ca7cea38f92af3576be70cc0a0",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2026-1e650f2b",
        title: "\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\uFF08\u7B2C\u4E8C\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF20261",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u79D1\u6280\u521B\u65B0",
          "\u4EA7\u4E1A"
        ],
        business_line: [],
        publish_date: "2026-01-07",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5404\u76F8\u5173\u90E8\u95E8\u3001\u4F01\u4E1A\uFF1A \u6839\u636E\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u6768\u5546\u52A1\u59D4\u89C4\u30142021\u30153\u53F7\uFF09\u548C\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\uFF082025\u7248\uFF09\u300B\u7684\u76F8\u5173\u89C4\u5B9A\u548C\u8981\u6C42\uFF0C\u7ECF\u6C47\u603B\u8BC4\u5BA1\u4E13\u5BB6\u548C\u7EFC\u5408\u8BC4\u4EF7\u610F\u89C1\uFF0C\u7533\u94C1\u65B9\u5706\u68C0\u6D4B\u79D1\u6280\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u4E09\u51EF\u5DE5\u7A0B\u54A8\u8BE2\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u7F57\u66FC\u79D1\u6280\u80A1\u4EFD\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u4E07\u7533\u4FE1\u606F\u4EA7\u4E1A\u80A1\u4EFD\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u5FEB\u535C\u65B0\u80FD\u6E90\u79D1\u6280\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u533B\u7C73\u4FE1\u606F\u6280\u672F\u6709\u9650\u516C\u53F8\u7B496\u5BB6\u4F01\u4E1A\u88AB\u8BA4\u5B9A\u4E3A2025\u5E74\u5EA6\uFF08\u7B2C\u4E8C\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u3002 \u7279\u6B64\u901A\u77E5\u3002 \u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u79D1\u6280\u548C\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2026/8/1110.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-01-07_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\uFF08\u7B2C\u4E8C\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-01-07_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\uFF08\u7B2C\u4E8C\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2026-01-07_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\uFF08\u7B2C\u4E8C\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5/original.html",
        hash: "1e650f2b33fc20dd7d90b1c360c9b2c3ed375de8af2a819997e270f1e60a208a",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-2bdc099f",
        title: "2026\u5E74\u4E2D\u56FD\u4EBA\u6C11\u94F6\u884C\u5DE5\u4F5C\u4F1A\u8BAE\u53EC\u5F00",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5DE5\u4F5C\u4F1A\u8BAE",
        theme: [
          "\u89C4\u5212",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-01-06",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "2026\u5E74\u4E2D\u56FD\u4EBA\u6C11\u94F6\u884C\u5DE5\u4F5C\u4F1A\u8BAE1\u67085\u65E5-6\u65E5\u53EC\u5F00\u3002",
        source_url: "https://www.gov.cn/lianbo/202601/content_7054107.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-06_\u4E2D\u56FD\u4EBA\u6C11\u94F6\u884C_2026\u5E74\u5DE5\u4F5C\u4F1A\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-06_\u4E2D\u56FD\u4EBA\u6C11\u94F6\u884C_2026\u5E74\u5DE5\u4F5C\u4F1A\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-06_\u4E2D\u56FD\u4EBA\u6C11\u94F6\u884C_2026\u5E74\u5DE5\u4F5C\u4F1A\u8BAE/original.html",
        hash: "2bdc099f463d8f36ec1375d632bef756e43c549b97e4da01dd53819a2da6039b",
        version: "v1",
        first_seen: "2026-01-06",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2026-6970adac",
        title: "\u5168\u56FD\u7F51\u4FE1\u529E\u4E3B\u4EFB\u4F1A\u8BAE\u5728\u4EAC\u53EC\u5F00",
        issuer: "\u4E2D\u592E\u7F51\u4FE1\u529E",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5DE5\u4F5C\u4F1A\u8BAE",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-01-06",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u200B1\u67085\u65E5\u81F36\u65E5\uFF0C\u5168\u56FD\u7F51\u4FE1\u529E\u4E3B\u4EFB\u4F1A\u8BAE\u5728\u4EAC\u53EC\u5F00\u3002\u4F1A\u8BAE\u575A\u6301\u4EE5\u4E60\u8FD1\u5E73\u65B0\u65F6\u4EE3\u4E2D\u56FD\u7279\u8272\u793E\u4F1A\u4E3B\u4E49\u601D\u60F3\u4E3A\u6307\u5BFC\uFF0C\u5168\u9762\u8D2F\u5F7B\u843D\u5B9E\u515A\u7684\u4E8C\u5341\u5927\u548C\u4E8C\u5341\u5C4A\u5386\u6B21\u5168\u4F1A\u7CBE\u795E\uFF0C\u6DF1\u5165\u5B66\u4E60\u8D2F\u5F7B\u4E60\u8FD1\u5E73\u6587\u5316\u601D\u60F3\u3001\u4E60\u8FD1\u5E73\u603B\u4E66\u8BB0\u5173\u4E8E\u7F51\u7EDC\u5F3A\u56FD\u7684\u91CD\u8981\u601D\u60F3\uFF0C\u6DF1\u5165\u5B66\u4E60\u8D2F\u5F7B\u4E60\u8FD1\u5E73\u603B\u4E66\u8BB0\u5728\u4E2D\u5171\u4E2D\u592E\u653F\u6CBB\u5C40\u7B2C\u4E8C\u5341\u4E09\u6B21\u96C6\u4F53\u5B66\u4E60\u65F6\u7684\u91CD\u8981\u8BB2\u8BDD\u7CBE\u795E\uFF0C\u4F20\u8FBE\u5B66\u4E60\u5168\u56FD\u5BA3\u4F20\u90E8\u957F\u4F1A\u8BAE\u7CBE\u795E\uFF0C\u56DE\u987E\u603B\u7ED32025\u5E74\u7F51\u7EDC\u5B89\u5168\u548C\u4FE1\u606F\u5316\u5DE5\u4F5C\u60C5\u51B5\uFF0C\u7814\u7A76\u90E8\u7F722026\u5E74\u91CD\u70B9\u4EFB\u52A1\u3002\u4E2D\u592E\u5BA3\u4F20\u90E8\u526F\u90E8\u957F\u3001\u4E2D\u592E\u7F51\u4FE1\u529E\u4E3B\u4EFB\u3001\u56FD\u5BB6\u7F51\u4FE1\u529E\u4E3B\u4EFB\u5E84\u8363\u6587\u51FA\u5E2D\u2026",
        source_url: "https://www.cac.gov.cn/2026-01/06/c_1769452940955576.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-06_\u4E2D\u592E\u7F51\u4FE1\u529E_\u5168\u56FD\u7F51\u4FE1\u529E\u4E3B\u4EFB\u4F1A\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-06_\u4E2D\u592E\u7F51\u4FE1\u529E_\u5168\u56FD\u7F51\u4FE1\u529E\u4E3B\u4EFB\u4F1A\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-06_\u4E2D\u592E\u7F51\u4FE1\u529E_\u5168\u56FD\u7F51\u4FE1\u529E\u4E3B\u4EFB\u4F1A\u8BAE/original.html",
        hash: "6970adaceb09fabadf6dc8e65799292509474c232558d3c9f7076be3fde617f6",
        version: "v1",
        first_seen: "2026-01-06",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "DIST-2026-54f14518",
        title: "\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u793E\u4F1A\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u89C4\u5212",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2026-01-05",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u793E\u4F1A\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A \u4E3A \u89C4\u8303\u548C\u52A0\u5F3A\u4E13\u9879\u8D44\u91D1\u4F7F\u7528\u7BA1\u7406 \uFF0C \u63D0\u9AD8\u8D22\u653F\u8D44\u91D1\u4F7F\u7528\u6548\u76CA\uFF0C\u53D1\u6325\u4E13\u9879\u8D44\u91D1\u7684\u5F15\u5BFC\u5E26\u52A8\u4F5C\u7528 \uFF0C\u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u8D77\u8349\u4E86\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\uFF0C\u73B0\u516C\u5F00\u5F81\u6C42\u610F\u89C1\uFF0C\u793E\u4F1A\u516C\u4F17\u53EF\u540C\u65F6\u5BF9\u5E02\u573A\u516C\u5E73\u7ADE\u4E89\u5F71\u54CD\u63D0\u51FA\u610F\u89C1\u5EFA\u8BAE\u3002 \u6B64\u6B21\u516C\u5F00\u5F81\u6C42\u610F\u89C1\u65F6\u95F4\u4E3A2026\u5E741\u67085\u65E5-2026\u5E741\u670816\u65E5\uFF0C\u53EF\u4EE5\u901A\u8FC7\u4EE5\u4E0B\u9014\u5F84\u63D0\u51FA\u610F\u89C1\uFF1A 1. \u7535\u5B50\u90AE\u4EF6\u8BF7\u53D1\u9001\u81F3\uFF1Awangha\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c069a97abda019b8d70ccce08a3.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-01-05_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u793E\u4F1A\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-01-05_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u793E\u4F1A\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-01-05_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u793E\u4F1A\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/original.html",
        hash: "54f14518f9ba9b1bc92be8478d1aeea10129e256fcb93d8da47d4cbdd270640a",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2026-68682062",
        title: "\u8D2F\u5F7B\u843D\u5B9E\u515A\u7684\u4E8C\u5341\u5C4A\u56DB\u4E2D\u5168\u4F1A\u548C\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE\u7CBE\u795E \u6DF1\u5165\u63A8\u8FDB\u6570\u5B57\u4E2D\u56FD\u5EFA\u8BBE\u2014\u2014\u5168\u56FD\u6570\u636E\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u4EAC\u53EC\u5F00",
        issuer: "\u56FD\u5BB6\u6570\u636E\u5C40",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5DE5\u4F5C\u4F1A\u8BAE",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2026-01-01",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "2025\u5E7412\u670829\u65E5\u81F330\u65E5\uFF0C\u5168\u56FD\u6570\u636E\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u4EAC\u53EC\u5F00\u3002\u4F1A\u8BAE\u4EE5\u4E60\u8FD1\u5E73\u65B0\u65F6\u4EE3\u4E2D\u56FD\u7279\u8272\u793E\u4F1A\u4E3B\u4E49\u601D\u60F3\u4E3A\u6307\u5BFC\uFF0C\u5168\u9762\u8D2F\u5F7B\u515A\u7684\u4E8C\u5341\u5927\u548C\u4E8C\u5341\u5C4A\u5386\u6B21\u5168\u4F1A\u7CBE\u795E\uFF0C\u8BA4\u771F\u843D\u5B9E\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE\u90E8\u7F72\u3001\u5168\u56FD\u53D1\u5C55\u548C\u6539\u9769\u5DE5\u4F5C\u4F1A\u8BAE\u8981\u6C42\uFF0C\u603B\u7ED32025\u5E74\u6570\u636E\u5DE5\u4F5C\uFF0C\u90E8\u7F722026\u5E74\u91CD\u70B9\u4EFB\u52A1\u3002\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u515A\u7EC4\u4E66\u8BB0\u3001\u4E3B\u4EFB\u90D1\u6805\u6D01\u51FA\u5E2D\u4F1A\u8BAE\u5E76\u8BB2\u8BDD\u3002\u56FD\u5BB6\u53D1\u5C55\u6539\u9769\u59D4\u515A\u7EC4\u6210\u5458\u3001\u56FD\u5BB6\u6570\u636E\u5C40\u5C40\u957F\u5218\u70C8\u5B8F\u4F5C\u5DE5\u4F5C\u62A5\u544A\u3002",
        source_url: "https://www.nda.gov.cn/sjj/jgsz/jld/llh/llhldhd/0101/20260101111929250024899_pc.html",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-01_\u56FD\u5BB6\u6570\u636E\u5C40_\u5168\u56FD\u6570\u636E\u5DE5\u4F5C\u4F1A\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-01_\u56FD\u5BB6\u6570\u636E\u5C40_\u5168\u56FD\u6570\u636E\u5DE5\u4F5C\u4F1A\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2026-01-01_\u56FD\u5BB6\u6570\u636E\u5C40_\u5168\u56FD\u6570\u636E\u5DE5\u4F5C\u4F1A\u8BAE/original.html",
        hash: "68682062f2b6e3aa5d8d024d62253c75baf8acba071a6b6899d1406cbe8cb076",
        version: "v1",
        first_seen: "2026-01-01",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "DIST-2026-46dfbf3e",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u63A8\u52A8\u5177\u8EAB\u667A\u80FD\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u610F\u89C1\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u653F\u5E9C",
        doc_number: "\u5F90\u65B0\u5DE5\u529E\u89C4\u30142025\u30154\u53F7",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u533A\u7EA7\u653F\u7B56",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2026-01-01",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u63A8\u52A8\u5177\u8EAB\u667A\u80FD\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u610F\u89C1\u300B\u5DF2\u7ECF\u533A\u653F\u5E9C\u540C\u610F,\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC,\u8BF7\u8BA4\u771F\u6309\u7167\u6267\u884C\u3002",
        source_url: "https://www.shanghai.gov.cn/zhengce/detail?siteId=0073&businessId=0073139",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-01-01_\u5F90\u6C47\u533A_\u63A8\u52A8\u5177\u8EAB\u667A\u80FD\u4EA7\u4E1A\u53D1\u5C55\u82E5\u5E72\u610F\u89C1",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-01-01_\u5F90\u6C47\u533A_\u63A8\u52A8\u5177\u8EAB\u667A\u80FD\u4EA7\u4E1A\u53D1\u5C55\u82E5\u5E72\u610F\u89C1/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2026-01-01_\u5F90\u6C47\u533A_\u63A8\u52A8\u5177\u8EAB\u667A\u80FD\u4EA7\u4E1A\u53D1\u5C55\u82E5\u5E72\u610F\u89C1/original.html",
        hash: "46dfbf3e80990d6372500bd22c9f606e2a4700891c48efe6b829279f65b4ef36",
        version: "v1",
        first_seen: "2026-01-01",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2025-fb67eb6f",
        title: "\u5168\u56FD\u8D22\u653F\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u5317\u4EAC\u53EC\u5F00",
        issuer: "\u8D22\u653F\u90E8",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5DE5\u4F5C\u4F1A\u8BAE",
        theme: [
          "\u89C4\u5212",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2025-12-28",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "12\u670827\u65E5\u81F328\u65E5\uFF0C\u5168\u56FD\u8D22\u653F\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u5317\u4EAC\u53EC\u5F00\u3002\u4F1A\u8BAE\u4EE5\u4E60\u8FD1\u5E73\u65B0\u65F6\u4EE3\u4E2D\u56FD\u7279\u8272\u793E\u4F1A\u4E3B\u4E49\u601D\u60F3\u4E3A\u6307\u5BFC\uFF0C\u5168\u9762\u8D2F\u5F7B\u843D\u5B9E\u515A\u7684\u4E8C\u5341\u5927\u548C\u4E8C\u5341\u5C4A\u5386\u6B21\u5168\u4F1A\u4EE5\u53CA\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE\u7CBE\u795E\uFF0C\u8D2F\u5F7B\u843D\u5B9E\u515A\u4E2D\u592E\u3001\u56FD\u52A1\u9662\u51B3\u7B56\u90E8\u7F72\uFF0C\u603B\u7ED32025\u5E74\u8D22\u653F\u5DE5\u4F5C\uFF0C\u5E03\u7F6E2026\u5E74\u91CD\u70B9\u4EFB\u52A1\u3002\u8D22\u653F\u90E8\u515A\u7EC4\u4E66\u8BB0\u3001\u90E8\u957F\u84DD\u4F5B\u5B89\u4F5C\u5DE5\u4F5C\u62A5\u544A\u3002",
        source_url: "https://www.mof.gov.cn/zhengwuxinxi/caizhengxinwen/202512/t20251228_3980545.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-28_\u8D22\u653F\u90E8_\u5168\u56FD\u8D22\u653F\u5DE5\u4F5C\u4F1A\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-28_\u8D22\u653F\u90E8_\u5168\u56FD\u8D22\u653F\u5DE5\u4F5C\u4F1A\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-28_\u8D22\u653F\u90E8_\u5168\u56FD\u8D22\u653F\u5DE5\u4F5C\u4F1A\u8BAE/original.html",
        hash: "fb67eb6fc8fc94b487bffff7fac18690d15300a11ae104ba7ca749c15648c78c",
        version: "v1",
        first_seen: "2025-12-28",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2025-1d4285d5",
        title: "\u5168\u56FD\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u4EAC\u53EC\u5F00",
        issuer: "\u5DE5\u4FE1\u90E8",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5DE5\u4F5C\u4F1A\u8BAE",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u6570\u636E"
        ],
        publish_date: "2025-12-26",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "2025\u5E7412\u670825\uFF0D26\u65E5\uFF0C\u5168\u56FD\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u4EAC\u53EC\u5F00\u3002\u4F1A\u8BAE\u4EE5\u4E60\u8FD1\u5E73\u65B0\u65F6\u4EE3\u4E2D\u56FD\u7279\u8272\u793E\u4F1A\u4E3B\u4E49\u601D\u60F3\u4E3A\u6307\u5BFC\uFF0C\u5168\u9762\u8D2F\u5F7B\u515A\u7684\u4E8C\u5341\u5927\u548C\u4E8C\u5341\u5C4A\u5386\u6B21\u5168\u4F1A\u7CBE\u795E\uFF0C\u6DF1\u5165\u5B66\u4E60\u8D2F\u5F7B\u4E60\u8FD1\u5E73\u603B\u4E66\u8BB0\u5173\u4E8E\u65B0\u578B\u5DE5\u4E1A\u5316\u7684\u91CD\u8981\u8BBA\u8FF0\uFF0C\u8BA4\u771F\u843D\u5B9E\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE\u7CBE\u795E\uFF0C\u603B\u7ED32025\u5E74\u548C\u201C\u5341\u56DB\u4E94\u201D\u65F6\u671F\u5DE5\u4F5C\uFF0C\u5206\u6790\u628A\u63E1\u65B0\u5F62\u52BF\uFF0C\u7814\u7A76\u201C\u5341\u4E94\u4E94\u201D\u65F6\u671F\u91CD\u70B9\u4EFB\u52A1\uFF0C\u90E8\u7F722026\u5E74\u91CD\u70B9\u5DE5\u4F5C\u3002",
        source_url: "https://www.miit.gov.cn/xwfb/bldhd/art/2025/art_c892d4b605a5446584a6edd547d58604.html",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-26_\u5DE5\u4FE1\u90E8_\u5168\u56FD\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u5DE5\u4F5C\u4F1A\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-26_\u5DE5\u4FE1\u90E8_\u5168\u56FD\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u5DE5\u4F5C\u4F1A\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-26_\u5DE5\u4FE1\u90E8_\u5168\u56FD\u5DE5\u4E1A\u548C\u4FE1\u606F\u5316\u5DE5\u4F5C\u4F1A\u8BAE/original.html",
        hash: "1d4285d56198b33694ba1a3c38f4748c30220e365bb3427c22eda0454e58f9d4",
        version: "v1",
        first_seen: "2025-12-26",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "SH-2025-1d3a4935",
        title: "\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u9074\u9009\u7ED3\u679C\u516C\u544A",
        issuer: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2025-12-25",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u4E00\u3001\u9074\u9009\u4FE1\u606F \u9074\u9009\u540D\u79F0\uFF1A\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u9074\u9009 \u9074\u9009\u7F16\u53F7\uFF1AXTJS2025-429 \u4E8C\u3001\u6210\u4EA4\u4FE1\u606F \u6210\u4EA4\u4EBA\uFF1A\u4E0A\u6D77\u4EEA\u7535\uFF08\u96C6\u56E2\uFF09\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u6570\u636E\u96C6\u56E2\u6709\u9650\u516C\u53F8 \u4E09\u3001\u516C\u544A\u671F\u9650 \u81EA\u672C\u516C\u544A\u53D1\u5E03\u4E4B\u65E5\u8D773\u65E5\u3002 \u56DB\u3001\u51E1\u5BF9\u672C\u6B21\u516C\u544A\u5185\u5BB9\u63D0\u51FA\u8BE2\u95EE\uFF0C\u8BF7\u6309\u4EE5\u4E0B\u65B9\u5F0F\u8054\u7CFB \u9074\u9009\u4EBA\uFF1A\u4E0A\u6D77\u5E02\u5927\u6570\u636E\u4E2D\u5FC3 \u5730\u5740\uFF1A\u4E0A\u6D77\u5E02\u9759\u5B89\u533A\u5BFF\u9633\u8DEF99\u5F0415\u53F7 \u8054\u7CFB\u4EBA\uFF1A\u5468\u8001\u5E08\u3001\u4F55\u8001\u5E08 \u7535\u8BDD\uFF1A021-23170353\u3001021-23170246 \u4EE3\u7406\u673A\u6784\uFF1A\u4E0A\u6D77\u4FE1\u6295\u5EFA\u8BBE\u6709\u9650\u516C\u53F8 \u5730 \u5740\uFF1A\u2026",
        source_url: "https://sdb.sh.gov.cn/gsgg/20251225/0ecf96efea1049c38a8a0aab2a6bfa9e.html",
        source_name: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2025-12-25_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u9074\u9009\u7ED3\u679C\u516C\u544A",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2025-12-25_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u9074\u9009\u7ED3\u679C\u516C\u544A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2025-12-25_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u9074\u9009\u7ED3\u679C\u516C\u544A/original.html",
        hash: "1d3a4935400d6a4ec5b4034eeb95f2d96052bed0a7035d6f8ebdf90eb595acec",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2025-d7b4c21c",
        title: "\u805A\u7126\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE | \u4E2D\u592E\u8D22\u529E\u6709\u5173\u8D1F\u8D23\u540C\u5FD7\u8BE6\u89E32025\u5E74\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE\u7CBE\u795E",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u89E3\u8BFB",
        subtype: "\u6743\u5A01\u89E3\u8BFB",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u6570\u636E"
        ],
        publish_date: "2025-12-16",
        effective_date: "",
        deadline: "",
        status: "\u5DF2\u8BFB",
        priority: 2,
        summary: "\u5728\u201C\u5341\u56DB\u4E94\u201D\u5373\u5C06\u6536\u5B98\u3001\u201C\u5341\u4E94\u4E94\u201D\u65B0\u7A0B\u5F85\u542F\u7684\u5173\u952E\u65F6\u70B9\uFF0C2025\u5E7412\u670810\u65E5\u81F311\u65E5\u53EC\u5F00\u7684\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE\u5907\u53D7\u77A9\u76EE\u3002",
        source_url: "https://www.gov.cn/zhengce/202512/content_7051904.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2025-12-16_\u4E2D\u56FD\u653F\u5E9C\u7F51_\u4E2D\u592E\u8D22\u529E\u8BE6\u89E3\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2025-12-16_\u4E2D\u56FD\u653F\u5E9C\u7F51_\u4E2D\u592E\u8D22\u529E\u8BE6\u89E3\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u89E3\u8BFB/2025-12-16_\u4E2D\u56FD\u653F\u5E9C\u7F51_\u4E2D\u592E\u8D22\u529E\u8BE6\u89E3\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE/original.html",
        hash: "d7b4c21c99b629e96f4f39505a76ae4fa42b078b3ffb057b96e422b699292187",
        version: "v1",
        first_seen: "2025-12-16",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2025-d604762b",
        title: "\u3010\u6DF1\u5165\u8D2F\u5F7B\u515A\u7684\u4E8C\u5341\u5C4A\u56DB\u4E2D\u5168\u4F1A\u548C\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE\u7CBE\u795E \u63A8\u52A8\u201C\u5341\u4E94\u4E94\u201D\u53D1\u5C55\u6539\u9769\u5DE5\u4F5C\u5F00\u597D\u5C40\u8D77\u597D\u6B65\u2014\u2014\u5168\u56FD\u53D1\u5C55\u548C\u6539\u9769\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u4EAC\u53EC\u5F00\u3011-\u56FD\u5BB6\u53D1\u5C55\u548C\u6539\u9769\u59D4\u5458\u4F1A",
        issuer: "\u56FD\u5BB6\u53D1\u6539\u59D4",
        doc_number: "\u53D1\u6539\u8D22\u91D1\u30142026\u30151593\u53F7",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u5DE5\u4F5C\u4F1A\u8BAE",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2025-12-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u6DF1\u5165\u8D2F\u5F7B\u515A\u7684\u4E8C\u5341\u5C4A\u56DB\u4E2D\u5168\u4F1A\u548C\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE\u7CBE\u795E \u63A8\u52A8\u201C\u5341\u4E94\u4E94\u201D\u53D1\u5C55\u6539\u9769\u5DE5\u4F5C\u5F00\u597D\u5C40\u8D77\u597D\u6B65\u2014\u2014\u5168\u56FD\u53D1\u5C55\u548C\u6539\u9769\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u4EAC\u53EC\u5F00",
        source_url: "https://www.ndrc.gov.cn/xwdt/xwfb/202512/t20251213_1402381.html",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-13_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5168\u56FD\u53D1\u5C55\u548C\u6539\u9769\u5DE5\u4F5C\u4F1A\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-13_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5168\u56FD\u53D1\u5C55\u548C\u6539\u9769\u5DE5\u4F5C\u4F1A\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-13_\u56FD\u5BB6\u53D1\u6539\u59D4_\u5168\u56FD\u53D1\u5C55\u548C\u6539\u9769\u5DE5\u4F5C\u4F1A\u8BAE/original.html",
        hash: "d604762b9f8bd7547f11dc0f973fd6f78b7fb5821519a0a6734fc017b4445646",
        version: "v1",
        first_seen: "2025-12-13",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2025-02e50242",
        title: "\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE\u5728\u5317\u4EAC\u4E3E\u884C \u4E60\u8FD1\u5E73\u53D1\u8868\u91CD\u8981\u8BB2\u8BDD",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u4F1A\u8BAE\u516C\u62A5",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2025-12-11",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE12\u670810\u65E5\u81F311\u65E5\u5728\u5317\u4EAC\u4E3E\u884C\u3002\u4E2D\u5171\u4E2D\u592E\u603B\u4E66\u8BB0\u3001\u56FD\u5BB6\u4E3B\u5E2D\u3001\u4E2D\u592E\u519B\u59D4\u4E3B\u5E2D\u4E60\u8FD1\u5E73\u51FA\u5E2D\u4F1A\u8BAE\u5E76\u53D1\u8868\u91CD\u8981\u8BB2\u8BDD\u3002",
        source_url: "https://www.gov.cn/yaowen/liebiao/202512/content_7050963.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-11_\u515A\u4E2D\u592E_\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-11_\u515A\u4E2D\u592E_\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-12-11_\u515A\u4E2D\u592E_\u4E2D\u592E\u7ECF\u6D4E\u5DE5\u4F5C\u4F1A\u8BAE/original.html",
        hash: "02e5024295c1d6c71c7ce96563be6f53f189d0a87de6a91430184b600b1ed6f5",
        version: "v1",
        first_seen: "2025-12-11",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "SH-2025-fe8d6374",
        title: "\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u9074\u9009\u516C\u544A",
        issuer: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        doc_number: "",
        level: "\u4E0A\u6D77",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2025-11-30",
        effective_date: "",
        deadline: "2025-12-22",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u4E3A\u63A8\u8FDB\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u5DE5\u4F5C\uFF0C\u6839\u636E\u300A\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u7BA1\u7406\u529E\u6CD5\u300B\u7B49\u8981\u6C42\uFF0C\u7ECF\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u6279\u51C6\uFF0C\u73B0\u9762\u5411\u793E\u4F1A\u516C\u5F00\u9074\u9009\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u3002 \u4E00\u3001\u9074\u9009\u5DE5\u4F5C\u6982\u51B5 1\uFF0E\u9074\u9009\u4EBA\uFF1A\u4E0A\u6D77\u5E02\u5927\u6570\u636E\u4E2D\u5FC3\u3002 2. \u4EE3\u7406\u673A\u6784\uFF1A\u4E0A\u6D77\u4FE1\u6295\u5EFA\u8BBE\u6709\u9650\u516C\u53F8\u3002 3. \u6388\u6743\u8FD0\u8425\u673A\u6784\u6570\u91CF\uFF1A2\u5BB6\u3002 4\uFF0E\u6388\u6743\u671F\u9650\uFF1A5\u5E74\u3002 5. \u9074\u9009\u5DE5\u4F5C\u7684\u4E3B\u8981\u6D41\u7A0B\uFF1A \uFF081\uFF09\u7B26\u5408\u7533\u62A5\u6761\u4EF6\u7684\u4E3B\u4F53\u4E0A\u4F20\u62A5\u540D\u8D44\u6599\uFF1B \uFF082\uFF09\u4EE3\u7406\u673A\u6784\u5BA1\u6838\u901A\u8FC7\uFF0C\u83B7\u53D6\u9074\u9009\u6587\u4EF6\uFF1B \uFF083\uFF09\u9012\u4EA4\u54CD\u5E94\u6587\u4EF6\uFF1B \uFF084\uFF09\u2026",
        source_url: "https://sdb.sh.gov.cn/gsgg/20251130/3de847c103bc46c3a5fd00428cd30a1a.html",
        source_name: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2025-11-30_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u9074\u9009\u516C\u544A",
        path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2025-11-30_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u9074\u9009\u516C\u544A/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u7533\u62A5/2025-11-30_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40_\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u673A\u6784\u9074\u9009\u516C\u544A/original.html",
        hash: "fe8d6374418d94a24e8790d6dc15210cc6d451f3ae5e9b773293f2cfc66a3a18",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2025-ef54ffab",
        title: "\u5173\u4E8E\u6768\u6D66\u533A\u201C\u63ED\u699C\u6302\u5E05\u201D\u652F\u6301\u4F01\u4E1A\u5E94\u7528\u573A\u666F\u5EFA\u8BBE\uFF08\u7B2C\u4E8C\u6279\uFF09\u7ACB\u9879\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202526",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2025-11-18",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u201C\u957F\u9633\u79C0\u5E26\u201D\u5728\u7EBF\u65B0\u7ECF\u6D4E\u4EA7\u4E1A\u96C6\u805A\u53D1\u5C55\u82E5\u5E72\u653F\u7B56\u300B\u7B49\u6587\u4EF6\u7CBE\u795E\uFF0C\u52A0\u5FEB\u4EBA\u5DE5\u667A\u80FD\u6280\u672F\u5728\u5782\u76F4\u884C\u4E1A\u7684\u6DF1\u5EA6\u6574\u5408\u548C\u5E7F\u6CDB\u5E94\u7528\uFF0C\u57F9\u80B2\u53D1\u5C55\u65B0\u52A8\u80FD\uFF0C\u53D1\u5C55\u65B0\u8D28\u751F\u4EA7\u529B\uFF0C\u805A\u7126\u5782\u7C7B\u5927\u6A21\u578B\uFF0C\u533A\u79D1\u6280\u7ECF\u6D4E\u59D4\u7EC4\u7EC7\u5F00\u5C55\u7B2C\u4E8C\u6279\u201C\u63ED\u699C\u6302\u5E05\u201D\u9879\u76EE\u7533\u62A5\uFF0C\u652F\u6301\u4F01\u4E1A\u5E94\u7528\u573A\u666F\u5EFA\u8BBE\uFF0C\u7ECF\u5E7F\u6CDB\u5F81\u96C6\u3001\u9700\u6C42\u9074\u9009\u3001\u9700\u6C42\u53D1\u699C\u3001\u9879\u76EE\u7533\u62A5\u3001\u4E13\u5BB6\u8BC4\u5BA1\u3001\u7ACB\u9879\u516C\u793A\u7B49\u7A0B\u5E8F\uFF0C\u73B0\u5BF9\u201C\u57FA\u4E8E3D\u6253\u5370\u89C4\u6A21\u5316\u751F\u4EA7\u573A\u666F\u4E0B\u7684\u5782\u7C7B\u5927\u6A21\u578B\u5E94\u7528\u793A\u8303\u9879\u76EE\u201D\u201C\u57FA\u4E8E\u5782\u7C7B\u5927\u6A21\u578B\u7684\u65E0\u4EBA\u673A\u96C6\u7FA4\u7BA1\u63A7\u5E73\u53F0\u201D\u7B492\u4E2A\u9879\u76EE\u4E88\u4EE5\u7ACB\u9879\u3002 \u8BF7\u5404\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2025/328/741.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-11-18_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u6768\u6D66\u533A\u201C\u63ED\u699C\u6302\u5E05\u201D\u652F\u6301\u4F01\u4E1A\u5E94\u7528\u573A\u666F\u5EFA\u8BBE\uFF08\u7B2C\u4E8C\u6279\uFF09\u7ACB\u9879\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-11-18_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u6768\u6D66\u533A\u201C\u63ED\u699C\u6302\u5E05\u201D\u652F\u6301\u4F01\u4E1A\u5E94\u7528\u573A\u666F\u5EFA\u8BBE\uFF08\u7B2C\u4E8C\u6279\uFF09\u7ACB\u9879\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-11-18_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u6768\u6D66\u533A\u201C\u63ED\u699C\u6302\u5E05\u201D\u652F\u6301\u4F01\u4E1A\u5E94\u7528\u573A\u666F\u5EFA\u8BBE\uFF08\u7B2C\u4E8C\u6279\uFF09\u7ACB\u9879\u7684\u901A\u77E5/original.html",
        hash: "ef54ffab9e019039af69276753d93749b647eb489f59386d194f640821c7395d",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2025-a24fbecf",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u6768\u6D66\u533A\u52A0\u5FEB\u201C\u4EBA\u5DE5\u667A\u80FD+\u653F\u52A1\u670D\u52A1\u201D\u6539\u9769 \u63A8\u52A8\u201C\u9AD8\u6548\u529E\u6210\u4E00\u4EF6\u4E8B\u201D \u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u657020257",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u7AEF\u4FA7",
          "\u6570\u636E"
        ],
        publish_date: "2025-11-17",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u533A\u5404\u90E8\u3001\u59D4\u3001\u529E\u3001\u5C40\uFF0C\u6CD5\u9662\u3001\u68C0\u5BDF\u9662\uFF0C\u5404\u8857\u9053\uFF0C\u5404\u4EBA\u6C11\u56E2\u4F53\uFF0C\u5404\u533A\u5C5E\u4F01\u4E1A\u53CA\u6709\u5173\u5355\u4F4D\uFF1A \u300A\u6768\u6D66\u533A\u52A0\u5FEB\u201C\u4EBA\u5DE5\u667A\u80FD+\u653F\u52A1\u670D\u52A1\u201D\u6539\u9769 \u63A8\u52A8\u201C\u9AD8\u6548\u529E\u6210\u4E00\u4EF6\u4E8B\u201D\u5B9E\u65BD\u65B9\u6848\u300B\u5DF2\u7ECF\u533A\u59D4\u3001\u533A\u653F\u5E9C\u540C\u610F\uFF0C\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u8BA4\u771F\u8D2F\u5F7B\u6267\u884C\u3002 \u4E0A\u6D77\u5E02\u6768\u6D66\u533A \u6570\u636E\u5C40 (\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u653F\u52A1\u670D\u52A1\u529E\u516C\u5BA4\uFF09 2025\u5E7411\u670817\u65E5 \u6768\u6D66\u533A\u52A0\u5FEB\u201C\u4EBA\u5DE5\u667A\u80FD+\u653F\u52A1\u670D\u52A1\u201D\u6539\u9769 \u63A8\u52A8\u201C\u9AD8\u6548\u529E\u6210\u4E00\u4EF6\u4E8B\u201D\u5B9E\u65BD\u65B9\u6848 \u4E3A\u4FC3\u8FDB\u653F\u52A1\u670D\u52A1\u6807\u51C6\u5316\u3001\u89C4\u8303\u5316\u3001\u4FBF\u5229\u5316\uFF0C\u6301\u7EED\u6DF1\u5316\u201C\u4E00\u7F51\u901A\u529E\u201D\uFF0C\u52A0\u5FEB\u201C\u4EBA\u5DE5\u667A\u80FD+\u653F\u52A1\u670D\u52A1\u201D\u6539\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/ypsjj-bmgw/2025/322/693.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-11-17_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u6768\u6D66\u533A\u52A0\u5FEB\u201C\u4EBA\u5DE5\u667A\u80FD+\u653F\u52A1\u670D\u52A1\u201D\u6539\u9769_\u63A8\u52A8\u201C\u9AD8\u6548\u529E\u6210\u4E00\u4EF6\u4E8B\u201D_\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-11-17_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u6768\u6D66\u533A\u52A0\u5FEB\u201C\u4EBA\u5DE5\u667A\u80FD+\u653F\u52A1\u670D\u52A1\u201D\u6539\u9769_\u63A8\u52A8\u201C\u9AD8\u6548\u529E\u6210\u4E00\u4EF6\u4E8B\u201D_\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-11-17_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u6768\u6D66\u533A\u52A0\u5FEB\u201C\u4EBA\u5DE5\u667A\u80FD+\u653F\u52A1\u670D\u52A1\u201D\u6539\u9769_\u63A8\u52A8\u201C\u9AD8\u6548\u529E\u6210\u4E00\u4EF6\u4E8B\u201D_\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5/original.html",
        hash: "a24fbecfe8a541aaef03a602f8cc3c7abf37e11cab5594b32fc5ba1f9c137687",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2025-7368c9c9",
        title: "\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u4EBA\u5DE5\u667A\u80FDOPC\u521B\u65B0\u521B\u4E1A\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2025-11-09",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u56FD\u52A1\u9662\u5173\u4E8E\u6DF1\u5165\u5B9E\u65BD\u201C\u4EBA\u5DE5\u667A\u80FD+\u201D\u884C\u52A8\u7684\u610F\u89C1\u300B,\u57F9\u80B2\u521B\u65B0\u521B\u4E1A\u65B0\u751F\u6001\uFF0C\u6253\u9020\u5177\u6709\u5168\u7403\u5F71\u54CD\u529B\u7684OPC\u521B\u65B0\u521B\u4E1A\u96C6\u805A\u533A\uFF0C \u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u8D77\u8349\u4E86\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u4EBA\u5DE5\u667A\u80FDOPC\u521B\u65B0\u521B\u4E1A\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\uFF0C\u73B0\u516C\u5F00\u5F81\u6C42\u516C\u4F17\u610F\u89C1 \u3002 \u6B64\u6B21\u516C\u5F00\u5F81\u6C42\u610F\u89C1\u65F6\u95F4\u4E3A202 5 \u5E74 11 \u6708 9 \u65E5-202 5 \u5E74 12 \u6708 8 \u65E5\u3002\u516C\u4F17\u53EF\u4EE5\u901A\u8FC7\u4EE5\u4E0B\u9014\u5F84\u63D0\u51FA\u610F\u89C1\uFF1A 1\u3001\u7535\u5B50\u90AE\u4EF6\u8BF7\u53D1\u9001\u81F3\uFF1A yuyang2022@xh.sh.cn 2\u3001\u4FE1\u4EF6\u8BF7\u5BC4\u81F3\uFF1A\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c069a97abda019b064d1c7e0318.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-11-09_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u4EBA\u5DE5\u667A\u80FDOPC\u521B\u65B0\u521B\u4E1A\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-11-09_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u4EBA\u5DE5\u667A\u80FDOPC\u521B\u65B0\u521B\u4E1A\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-11-09_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u4EBA\u5DE5\u667A\u80FDOPC\u521B\u65B0\u521B\u4E1A\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/original.html",
        hash: "7368c9c9e433f23e0864875b414a0f8008e654a2cc759b304c85e67720733f7e",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2025-86d5a667",
        title: "\u4E2D\u5171\u4E2D\u592E\u5173\u4E8E\u5236\u5B9A\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u7B2C\u5341\u4E94\u4E2A\u4E94\u5E74\u89C4\u5212\u7684\u5EFA\u8BAE",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u4E2D\u592E\u6587\u4EF6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2025-10-28",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u4E2D\u56FD\u5171\u4EA7\u515A\u7B2C\u4E8C\u5341\u5C4A\u4E2D\u592E\u59D4\u5458\u4F1A\u7B2C\u56DB\u6B21\u5168\u4F53\u4F1A\u8BAE\u6DF1\u5165\u5206\u6790\u56FD\u9645\u56FD\u5185\u5F62\u52BF\uFF0C\u5C31\u5236\u5B9A\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u201C\u5341\u4E94\u4E94\u201D\u89C4\u5212\u63D0\u51FA\u4EE5\u4E0B\u5EFA\u8BAE\u3002",
        source_url: "https://www.gov.cn/zhengce/202510/content_7046050.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-10-28_\u515A\u4E2D\u592E_\u5341\u4E94\u4E94\u89C4\u5212\u5EFA\u8BAE",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-10-28_\u515A\u4E2D\u592E_\u5341\u4E94\u4E94\u89C4\u5212\u5EFA\u8BAE/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-10-28_\u515A\u4E2D\u592E_\u5341\u4E94\u4E94\u89C4\u5212\u5EFA\u8BAE/original.html",
        hash: "86d5a667b14f9406cffd77a068de645d1f71a51d4865224d2e399b5c8b1e000f",
        version: "v1",
        first_seen: "2025-10-28",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "DIST-2025-0275e61e",
        title: "\u5173\u4E8E\u6768\u6D66\u533A\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A2024\u5E74\u5EA6\u8003\u6838\u7ED3\u679C\u7684\u901A\u62A5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202525",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u79D1\u6280\u521B\u65B0",
          "\u4EA7\u4E1A"
        ],
        business_line: [],
        publish_date: "2025-10-22",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5173\u4E8E\u6768\u6D66\u533A\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A 2024\u5E74\u5EA6\u8003\u6838\u7ED3\u679C\u7684\u901A\u62A5 \u6839\u636E\u300A\u6768\u6D66\u533A\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u6768 \u5546\u52A1\u59D4\u89C4 [20 21 ] 2 \u53F7\uFF09 \u548C \u300A\u5173\u4E8E\u5F00\u5C55\u6768\u6D66\u533A\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A 202 4 \u5E74\u5EA6\u8003\u6838\u7684\u901A\u77E5\u300B\uFF08\u6768\u79D1\u7ECF [202 5 ] 16 \u53F7\uFF09 \u7684\u76F8\u5173\u8981\u6C42 \uFF0C \u533A \u79D1\u7ECF\u59D4\u4E8E 20 25 \u5E74 9 \u6708 \u7EC4\u7EC7 \u5F00\u5C55 \u4E86 \u6768\u6D66\u533A\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A 20 24 \u5E74 \u5EA6\u8003\u6838 \u5DE5\u4F5C \u3002 \u7ECF \u56ED\u533A\u73B0\u573A\u7B54\u8FA9 \u3001 \u56ED\u533A\u8003\u6838\u5DE5\u4F5C\u5C0F\u7EC4\u8BC4\u8BAE \uFF0C\u5F62\u6210\u8003\u6838\u7ED3\u679C\u62A5\u533A \u5206\u7BA1\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2025/303/332.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-10-22_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u6768\u6D66\u533A\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A2024\u5E74\u5EA6\u8003\u6838\u7ED3\u679C\u7684\u901A\u62A5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-10-22_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u6768\u6D66\u533A\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A2024\u5E74\u5EA6\u8003\u6838\u7ED3\u679C\u7684\u901A\u62A5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-10-22_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u6768\u6D66\u533A\u6587\u5316\u521B\u610F\u4EA7\u4E1A\u56ED\u533A2024\u5E74\u5EA6\u8003\u6838\u7ED3\u679C\u7684\u901A\u62A5/original.html",
        hash: "0275e61e78dd139fceedfb1335f08b1a3b4dfc0abcd42340b1dada68e31d6534",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2025-2fc07dd5",
        title: "\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202524",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [
          "\u6570\u636E"
        ],
        publish_date: "2025-10-21",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u6839\u636E\u300A\u5173\u4E8E\u5F00\u5C552025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7684\u901A\u77E5\u300B\uFF08\u6768\u79D1\u7ECF\u30142025\u30157\u53F7\uFF09\u7684\u8981\u6C42\uFF0C\u7ECF\u81EA\u4E3B\u7533\u62A5\u3001\u9A8C\u6536\u8BC4\u4F30\uFF0C2023\u5E74\u7ACB\u9879\u768424\u5BB6\u533A\u53CC\u521B\u3001\u79D1\u6280\u5C0F\u5DE8\u4EBA\u4F01\u4E1A\u4E2D\u201C\u7EAC\u666F\u50A8\u80FD\u79D1\u6280\u6709\u9650\u516C\u53F8\u201D\u7B4912\u5BB6\u4F01\u4E1A\u9A8C\u6536\u7ED3\u679C\u4E3A\u201C\u4F18\u826F\u201D,\u201C\u5FB7\u827E\u67EF\u5DE5\u7A0B\u6280\u672F\uFF08\u4E0A\u6D77\uFF09\u6709\u9650\u516C\u53F8\u201D\u7B498\u5BB6\u4F01\u4E1A\u9A8C\u6536\u7ED3\u679C\u4E3A\u201C\u5408\u683C\u201D,4\u5BB6\u4F01\u4E1A\u9A8C\u6536\u7ED3\u679C\u4E3A\u201C\u672A\u901A\u8FC7\u201D\u3002\u73B0\u5C06\u5408\u683C\u53CA\u4EE5\u4E0A\u4F01\u4E1A\u540D\u5355\u4E88\u4EE5\u516C\u5E03\u3002 \u7279\u6B64\u901A\u77E5\u3002 \u9644\u4EF6\uFF1A2025\u5E74\u5EA6\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C \u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u79D1\u6280\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2025/299/285.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-10-21_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-10-21_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-10-21_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u4E0A\u6D77\u5E02\u6768\u6D66\u533A\u5C0F\u5DE8\u4EBA\u5DE5\u7A0B\u9A8C\u6536\u8BC4\u4F30\u7ED3\u679C\u7684\u901A\u77E5/original.html",
        hash: "2fc07dd587edbb6fd2d9871162ac205aebd512f345a50f3de4be6d1a1c8cc924",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2025-3a15112e",
        title: "\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202521",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2025-10-10",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u5173\u4E8E\u516C\u5E03 2025\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3 \u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5 \u5404\u76F8\u5173\u90E8\u95E8\u3001\u4F01\u4E1A\uFF1A \u6839\u636E\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u6768\u5546\u52A1\u59D4\u89C4\u3014 2021\u30153\u53F7\uFF09\u548C\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\uFF082025\u7248\uFF09\u300B\u7684\u76F8\u5173\u89C4\u5B9A\u548C\u8981\u6C42\uFF0C\u7ECF\u6C47\u603B\u8BC4\u5BA1\u4E13\u5BB6\u548C\u7EFC\u5408\u8BC4\u4EF7\u610F\u89C1\uFF0C\u534E\u592A\u6781\u5149\u5149\u7535\u6280\u672F\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u58F0\u7F51\u79D1\u6280\u6709\u9650\u516C\u53F8\u3001\u4E0A\u6D77\u98DE\u667A\u7535\u5B50\u79D1\u6280\u6709\u9650\u516C\u53F8\u3001\u4E2D\u5EFA\u4E09\u5C40\u96C6\u56E2\u534E\u4E1C\u5EFA\u8BBE\u6709\u9650\u516C\u53F8\u3001\u8D62\u5BCC\u4EEA\u5668\u79D1\u6280\uFF08\u4E0A\u6D77\uFF09\u6709\u9650\u516C\u53F8\u7B495\u5BB6\u4F01\u4E1A\u88AB\u8BA4\u5B9A\u4E3A2025\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2025/288/5b6251e1e24de4962291fbb2237fdf06.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2025-10-10_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2025-10-10_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2025-10-10_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\uFF08\u7B2C\u4E00\u6279\uFF09\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u7ED3\u679C\u7684\u901A\u77E5/original.html",
        hash: "3a15112ea722aa8acf31c0b14e1bef1d4e16bc1b56a99d6ff5381443f8f39156",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2025-0a1482cd",
        title: "\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5",
        issuer: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        doc_number: "\u6768\u79D1\u7ECF202522",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2025-10-10",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5173\u4E8E\u516C\u5E03 2025\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5 \u5404\u76F8\u5173\u90E8\u95E8\u3001\u4F01\u4E1A\uFF1A \u6839\u636E\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7BA1\u7406\u529E\u6CD5\u300B\uFF08\u6768\u5546\u52A1\u59D4\u89C4\u3014 2021\u30153\u53F7\uFF09\u548C\u300A\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BA4\u5B9A\u548C\u8BC4\u4EF7\u5DE5\u4F5C\u6307\u5357\uFF082025\u7248\uFF09\u300B\u7B49\u6587\u4EF6\u89C4\u5B9A\uFF0C\u6768\u6D66\u533A\u79D1\u6280\u7ECF\u6D4E\u59D4\u7EC4\u7EC7\u5F00\u5C55\u4E862025\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u5DE5\u4F5C\uFF0C\u5BF9\u5217\u51652025\u5E74\u5EA6\u8BC4\u4EF7\u8303\u56F4\u768424\u5BB6\u533A\u7EA7\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7684\u8FD0\u884C\u60C5\u51B5\u4E88\u4EE5\u8BC4\u4EF7\u3002\u7ECF\u4E13\u5BB6\u8BC4\u4EF7\u3001\u7EFC\u5408\u8BC4\u4EF7\u548C\u7ED3\u679C\u516C\u793A\u7B49\u7A0B\u5E8F\uFF0C\u5F62\u6210\u6700\u7EC8\u8BC4\u4EF7\u7ED3\u679C\u3002\u73B0\u5C062025\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u2026",
        source_url: "https://www.shyp.gov.cn/zhengwu/kw-bmgw/2025/288/7cdbb8b42f497337d0795e3d3f72c3bd.html",
        source_name: "\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-10-10_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-10-10_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-10-10_\u6768\u6D66\u533A\xB7\u653F\u5E9C\u6587\u4EF6_\u5173\u4E8E\u516C\u5E032025\u5E74\u5EA6\u6768\u6D66\u533A\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u8BC4\u4EF7\u7ED3\u679C\u7684\u901A\u77E5/original.html",
        hash: "0a1482cd46b596235bc95a33091278b33e70e9ad8e3f08f399648023d0350021",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2025-a208bc83",
        title: "\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u4FC3\u8FDB\u667A\u80FD\u4F53\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u5927\u8111/\u4E16\u754C\u6A21\u578B",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2025-08-12",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u4E3A\u6DF1\u5165\u5B9E\u65BD\u201C\u4EBA\u5DE5\u667A\u80FD+\u201D\u884C\u52A8\uFF0C\u52A0\u5FEB\u5F62\u6210\u667A\u80FD\u7ECF\u6D4E\u65B0\u5F62\u6001\uFF0C\u63A8\u52A8\u667A\u80FD\u4F53\u7B49\u201C\u4EBA\u5DE5\u667A\u80FD+\u201D\u91CD\u8981\u57FA\u7840\u8BBE\u65BD\u58EE\u5927\uFF0C\u4FC3\u8FDB\u667A\u80FD\u4F53\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C \u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u8D77\u8349\u4E86\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u4FC3\u8FDB\u667A\u80FD\u4F53\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\uFF0C\u73B0\u516C\u5F00\u5F81\u6C42\u516C\u4F17\u610F\u89C1 \u3002 \u6B64\u6B21\u516C\u5F00\u5F81\u6C42\u610F\u89C1\u65F6\u95F4\u4E3A202 5 \u5E74 8 \u6708 12 \u65E5-202 5 \u5E74 9 \u6708 11 \u65E5\u3002\u516C\u4F17\u53EF\u4EE5\u901A\u8FC7\u4EE5\u4E0B\u9014\u5F84\u63D0\u51FA\u610F\u89C1\uFF1A 1\u3001\u7535\u5B50\u90AE\u4EF6\u8BF7\u53D1\u9001\u81F3\uFF1A yuyang2022@xh.sh.cn 2\u3001\u4FE1\u4EF6\u8BF7\u5BC4\u81F3\uFF1A\u4E0A\u6D77\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c06982a9c100199375701c40d68.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-08-12_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u4FC3\u8FDB\u667A\u80FD\u4F53\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-08-12_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u4FC3\u8FDB\u667A\u80FD\u4F53\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-08-12_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u4FC3\u8FDB\u667A\u80FD\u4F53\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\uFF08\u5F81\u8BE2\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/original.html",
        hash: "a208bc83d665d999891a2469b4abda79e61ef32063e7dd408cbf2b2c6c4eeb07",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2025-b169dc13",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "\u5F90\u79D1\u59D4202511",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2025-08-11",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5173\u4E8E\u5370\u53D1\u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5 \u533A\u5404\u6709\u5173\u59D4\u3001\u529E\u3001\u5C40\uFF0C\u5404\u8857\u9053\u3001\u534E\u6CFE\u9547\uFF0C\u6709\u5173\u5355\u4F4D\uFF1A \u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u5DF2\u7ECF\u533A\u653F\u5E9C\u540C\u610F\uFF0C\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u8BA4\u771F\u6309\u7167\u6267\u884C\u3002 \u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A \u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u5E02\u573A\u76D1\u7763\u7BA1\u7406\u5C40 2025 \u5E74 8 \u6708 11 \u65E5 \u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD \u4E3A\u52A0\u5FEB\u63A8\u8FDB\u5F90\u6C47\u4EEA\u5668\u4EEA\u8868\u9886\u57DF\u7684\u6280\u672F\u521B\u65B0\u4E0E\u4EA7\u4E1A\u5316\u5E94\u7528\uFF0C\u5B8C\u5584\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u751F\u6001\u4F53\u7CFB\uFF0C\u6253\u9020\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u96C6\u7FA4\u548C\u521B\u65B0\u7B56\u6E90\u9AD8\u5730\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c06982a9c10019897d39d490359.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-08-11_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-08-11_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-08-11_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u63AA\u65BD\u300B\u7684\u901A\u77E5/original.html",
        hash: "b169dc132d4c32e2778f56da1a376aed2bff05afb570c6c3a43f3502b50d48ba",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2025-4e0ab089",
        title: "\u4E0A\u6D77\u5E02\u4EBA\u6C11\u653F\u5E9C\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u7BA1\u7406\u529E\u6CD5\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "\u7684\u901A\u77E5\u6CAA\u5E9C\u529E\u53D1\u30142025\u301515\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u89C4\u5212"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2025-08-05",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E0A\u6D77\u5E02\u4EBA\u6C11\u653F\u5E9C\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u7BA1\u7406\u529E\u6CD5\u300B\u7684\u901A\u77E5 \u6CAA\u5E9C\u529E\u53D1\u30142025\u301515\u53F7 \u5404\u533A\u4EBA\u6C11\u653F\u5E9C\uFF0C\u5E02\u653F\u5E9C\u5404\u59D4\u3001\u529E\u3001\u5C40\uFF1A \u300A\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u7BA1\u7406\u529E\u6CD5\u300B\u5DF2\u7ECF\u5E02\u653F\u5E9C\u540C\u610F\uFF0C\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u8BA4\u771F\u6309\u7167\u6267\u884C\u3002 \u4E0A\u6D77\u5E02\u4EBA\u6C11\u653F\u5E9C\u529E\u516C\u5385 2025\u5E747\u670812\u65E5 \u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u7BA1\u7406\u529E\u6CD5 \u7B2C\u4E00\u7AE0 \u603B\u5219 \u7B2C\u4E00\u6761\uFF08\u76EE\u7684\u4F9D\u636E\uFF09 \u4E3A\u52A0\u5FEB\u63A8\u8FDB\u516C\u5171\u6570\u636E\u8D44\u6E90\u5F00\u53D1\u5229\u7528\uFF0C\u89C4\u8303\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\uFF0C\u57F9\u80B2\u6570\u636E\u8981\u7D20\u5E02\u573A\uFF0C\u53D1\u5C55\u65B0\u8D28\u751F\u4EA7\u529B\uFF0C\u4F18\u5316\u8425\u5546\u73AF\u2026",
        source_url: "https://sdb.sh.gov.cn/zcwj/zcwj/20250805/0454af720dbb4514a11fe5c98bc17498.html",
        source_name: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2025-08-05_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6_\u4E0A\u6D77\u5E02\u4EBA\u6C11\u653F\u5E9C\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u7BA1\u7406\u529E\u6CD5\u300B\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2025-08-05_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6_\u4E0A\u6D77\u5E02\u4EBA\u6C11\u653F\u5E9C\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u7BA1\u7406\u529E\u6CD5\u300B\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2025-08-05_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6_\u4E0A\u6D77\u5E02\u4EBA\u6C11\u653F\u5E9C\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u8D44\u6E90\u6388\u6743\u8FD0\u8425\u7BA1\u7406\u529E\u6CD5\u300B\u7684\u901A\u77E5/original.html",
        hash: "4e0ab0895cbe59b9a709ebd9fc402df558cdcf437f0d1b4aa9948155a61cb24b",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2025-ed19107a",
        title: "\u4E0A\u6D77\u5E02\u4EBA\u6C11\u653F\u5E9C\u529E\u516C\u5385\u5173\u4E8E\u5370\u53D1\u300A\u4E0A\u6D77\u5E02\u5177\u8EAB\u667A\u80FD\u4EA7\u4E1A\u53D1\u5C55\u5B9E\u65BD\u65B9\u6848\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u653F\u5E9C\xB7\u653F\u7B56\u641C\u7D22",
        doc_number: "\u6CAA\u5E9C\u529E\u89C420256",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EA7\u4E1A"
        ],
        business_line: [],
        publish_date: "2025-07-28",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "",
        source_url: "https://www.shanghai.gov.cn/zhengce/detail?siteId=0001&businessId=f9cb53544505426d807055ca20bd69fc",
        source_name: "\u4E0A\u6D77\u5E02\u653F\u5E9C\xB7\u653F\u7B56\u641C\u7D22",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2025-07-28_\u4E0A\u6D77\u5E02\u653F\u5E9C_\u4E0A\u6D77\u5E02\u5177\u8EAB\u667A\u80FD\u4EA7\u4E1A\u53D1\u5C55\u5B9E\u65BD\u65B9\u6848",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2025-07-28_\u4E0A\u6D77\u5E02\u653F\u5E9C_\u4E0A\u6D77\u5E02\u5177\u8EAB\u667A\u80FD\u4EA7\u4E1A\u53D1\u5C55\u5B9E\u65BD\u65B9\u6848/content_v2.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2025-07-28_\u4E0A\u6D77\u5E02\u653F\u5E9C_\u4E0A\u6D77\u5E02\u5177\u8EAB\u667A\u80FD\u4EA7\u4E1A\u53D1\u5C55\u5B9E\u65BD\u65B9\u6848/original.html",
        hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        version: "v2",
        first_seen: "2025-07-28",
        imported_at: "2026-11-12",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "SH-2025-f9ea593a",
        title: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u5173\u4E8E\u5370\u53D1\u300A2025\u5E74\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u5F00\u653E\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5",
        issuer: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "\u7684\u901A\u77E5\u6CAA\u6570\u30142025\u301512\u53F7",
        level: "\u4E0A\u6D77",
        type: "\u539F\u6587",
        subtype: "\u89C4\u5212",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2025-06-12",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 3,
        summary: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u5173\u4E8E\u5370\u53D1\u300A2025\u5E74\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u5F00\u653E\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5 \u6CAA\u6570\u30142025\u301512\u53F7 \u5404\u6709\u5173\u5355\u4F4D\uFF0C\u5404\u533A\u6570\u636E\u5C40\uFF1A \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u4E2D\u5171\u4E2D\u592E\u529E\u516C\u5385 \u56FD\u52A1\u9662\u529E\u516C\u5385\u5173\u4E8E\u52A0\u5FEB\u516C\u5171\u6570\u636E\u8D44\u6E90\u5F00\u53D1\u5229\u7528\u7684\u610F\u89C1\u300B\u300A\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u5F00\u653E\u6682\u884C\u529E\u6CD5\u300B\u7B49\u76F8\u5173\u90E8\u7F72\uFF0C\u73B0\u5370\u53D1\u300A2025\u5E74\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u5F00\u653E\u5DE5\u4F5C\u65B9\u6848\u300B\uFF0C\u8BF7\u7ED3\u5408\u5B9E\u9645\uFF0C\u505A\u597D\u63A8\u8FDB\u843D\u5B9E\u5DE5\u4F5C\u3002 \u7279\u6B64\u901A\u77E5\u3002 \u4E0A\u6D77\u5E02\u6570\u636E\u5C40 2025\u5E746\u67086\u65E5 2025\u5E74\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u5F00\u653E\u5DE5\u4F5C\u65B9\u6848 \u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u4E2D\u5171\u4E2D\u592E\u529E\u516C\u5385 \u56FD\u52A1\u9662\u529E\u516C\u5385\u2026",
        source_url: "https://sdb.sh.gov.cn/zcwj/zcwj/20250612/05154394cc204091a534e65731b6ec41.html",
        source_name: "\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2025-06-12_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u5173\u4E8E\u5370\u53D1\u300A2025\u5E74\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u5F00\u653E\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5",
        path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2025-06-12_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u5173\u4E8E\u5370\u53D1\u300A2025\u5E74\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u5F00\u653E\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5/content.md",
        original_path: "03_\u4E0A\u6D77\u5E02/\u539F\u6587/2025-06-12_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\xB7\u653F\u7B56\u6587\u4EF6_\u4E0A\u6D77\u5E02\u6570\u636E\u5C40\u5173\u4E8E\u5370\u53D1\u300A2025\u5E74\u4E0A\u6D77\u5E02\u516C\u5171\u6570\u636E\u5F00\u653E\u5DE5\u4F5C\u65B9\u6848\u300B\u7684\u901A\u77E5/original.html",
        hash: "f9ea593a54680a337fde8e933fc77b3cf2b0d11a4c0bcd954720065b25f94e2d",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "CN-2025-6c2cbe6f",
        title: "\u5173\u4E8E2024\u5E74\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u8BA1\u5212\u6267\u884C\u60C5\u51B5\u4E0E2025\u5E74\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u8BA1\u5212\u8349\u6848\u7684\u62A5\u544A",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u8BA1\u5212\u62A5\u544A",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u7AEF\u4FA7"
        ],
        publish_date: "2025-03-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u53D7\u56FD\u52A1\u9662\u59D4\u6258\uFF0C\u73B0\u5C062024\u5E74\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u8BA1\u5212\u6267\u884C\u60C5\u51B5\u4E0E2025\u5E74\u56FD\u6C11\u7ECF\u6D4E\u548C\u793E\u4F1A\u53D1\u5C55\u8BA1\u5212\u8349\u6848\u63D0\u8BF7\u5341\u56DB\u5C4A\u5168\u56FD\u4EBA\u5927\u4E09\u6B21\u4F1A\u8BAE\u5BA1\u67E5\uFF0C\u5E76\u8BF7\u5168\u56FD\u653F\u534F\u5404\u4F4D\u59D4\u5458\u63D0\u51FA\u610F\u89C1\u3002",
        source_url: "https://www.gov.cn/yaowen/liebiao/202503/content_7013429.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-03-13_\u56FD\u5BB6\u53D1\u6539\u59D4_2025\u8BA1\u5212\u62A5\u544A",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-03-13_\u56FD\u5BB6\u53D1\u6539\u59D4_2025\u8BA1\u5212\u62A5\u544A/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-03-13_\u56FD\u5BB6\u53D1\u6539\u59D4_2025\u8BA1\u5212\u62A5\u544A/original.html",
        hash: "6c2cbe6fe9eda175a7c1b002d3cf07106f300f93601108034702164f60a06ef3",
        version: "v1",
        first_seen: "2025-03-13",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2025-b0cbc683",
        title: "\u5173\u4E8E2024\u5E74\u4E2D\u592E\u548C\u5730\u65B9\u9884\u7B97\u6267\u884C\u60C5\u51B5\u4E0E2025\u5E74\u4E2D\u592E\u548C\u5730\u65B9\u9884\u7B97\u8349\u6848\u7684\u62A5\u544A",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u9884\u7B97\u62A5\u544A",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2025-03-13",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u53D7\u56FD\u52A1\u9662\u59D4\u6258\uFF0C\u73B0\u5C062024\u5E74\u4E2D\u592E\u548C\u5730\u65B9\u9884\u7B97\u6267\u884C\u60C5\u51B5\u4E0E2025\u5E74\u4E2D\u592E\u548C\u5730\u65B9\u9884\u7B97\u8349\u6848\u63D0\u8BF7\u5341\u56DB\u5C4A\u5168\u56FD\u4EBA\u5927\u4E09\u6B21\u4F1A\u8BAE\u5BA1\u67E5\uFF0C\u5E76\u8BF7\u5168\u56FD\u653F\u534F\u5404\u4F4D\u59D4\u5458\u63D0\u51FA\u610F\u89C1\u3002",
        source_url: "https://www.gov.cn/yaowen/liebiao/202503/content_7013431.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-03-13_\u8D22\u653F\u90E8_2025\u9884\u7B97\u62A5\u544A",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-03-13_\u8D22\u653F\u90E8_2025\u9884\u7B97\u62A5\u544A/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-03-13_\u8D22\u653F\u90E8_2025\u9884\u7B97\u62A5\u544A/original.html",
        hash: "b0cbc6837e46bd516b138f43fbdda6bc700d6f553c0a662e63241e6b8d3cfae7",
        version: "v1",
        first_seen: "2025-03-13",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "CN-2025-4f15bfba",
        title: "\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A",
        issuer: "\u4E2D\u56FD\u653F\u5E9C\u7F51",
        doc_number: "",
        level: "\u56FD\u5BB6",
        type: "\u539F\u6587",
        subtype: "\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2025-03-12",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 4,
        summary: "\u8FC7\u53BB\u4E00\u5E74\uFF0C\u6211\u56FD\u53D1\u5C55\u5386\u7A0B\u5F88\u4E0D\u5E73\u51E1\u3002\u515A\u7684\u4E8C\u5341\u5C4A\u4E09\u4E2D\u5168\u4F1A\u80DC\u5229\u53EC\u5F00\uFF0C\u5BF9\u8FDB\u4E00\u6B65\u5168\u9762\u6DF1\u5316\u6539\u9769\u3001\u63A8\u8FDB\u4E2D\u56FD\u5F0F\u73B0\u4EE3\u5316\u4F5C\u51FA\u90E8\u7F72\u3002\u6211\u4EEC\u9686\u91CD\u5E86\u795D\u4E2D\u534E\u4EBA\u6C11\u5171\u548C\u56FD\u6210\u7ACB75\u5468\u5E74\uFF0C\u6781\u5927\u6FC0\u53D1\u4E86\u5168\u56FD\u5404\u65CF\u4EBA\u6C11\u7684\u7231\u56FD\u70ED\u60C5\u548C\u594B\u6597\u7CBE\u795E\u3002\u4E00\u5E74\u6765\uFF0C\u9762\u5BF9\u5916\u90E8\u538B\u529B\u52A0\u5927\u3001\u5185\u90E8\u56F0\u96BE\u589E\u591A\u7684\u590D\u6742\u4E25\u5CFB\u5F62\u52BF\uFF0C\u5728\u4EE5\u4E60\u8FD1\u5E73\u540C\u5FD7\u4E3A\u6838\u5FC3\u7684\u515A\u4E2D\u592E\u575A\u5F3A\u9886\u5BFC\u4E0B\uFF0C\u5168\u56FD\u5404\u65CF\u4EBA\u6C11\u7825\u783A\u594B\u8FDB\u3001\u653B\u575A\u514B\u96BE\uFF0C\u7ECF\u6D4E\u8FD0\u884C\u603B\u4F53\u5E73\u7A33\u3001\u7A33\u4E2D\u6709\u8FDB\uFF0C\u5168\u5E74\u7ECF\u6D4E\u793E\u4F1A\u53D1\u5C55\u4E3B\u8981\u76EE\u6807\u4EFB\u52A1\u987A\u5229\u5B8C\u6210\uFF0C\u9AD8\u8D28\u91CF\u53D1\u5C55\u624E\u5B9E\u63A8\u8FDB\uFF0C\u65B0\u8D28\u751F\u4EA7\u529B\u7A33\u6B65\u53D1\u5C55\uFF0C\u6211\u56FD\u7ECF\u6D4E\u5B9E\u529B\u3001\u79D1\u2026",
        source_url: "https://www.gov.cn/yaowen/liebiao/202503/content_7013163.htm",
        folder: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-03-12_\u56FD\u52A1\u9662_2025\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A",
        path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-03-12_\u56FD\u52A1\u9662_2025\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A/content.md",
        original_path: "01_\u56FD\u5BB6\u5B8F\u89C2/\u539F\u6587/2025-03-12_\u56FD\u52A1\u9662_2025\u653F\u5E9C\u5DE5\u4F5C\u62A5\u544A/original.html",
        hash: "4f15bfba6002a949782acbea97fa062efbbd8c1258b39c68d2e7c1a0f466c307",
        version: "v1",
        first_seen: "2025-03-12",
        imported_at: "2026-11-12",
        updated_at: "2026-11-12"
      },
      {
        doc_id: "DIST-2025-1e1ec168",
        title: "\u5173\u4E8E\u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u5B9E\u65BD\u610F\u89C1\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2025-03-03",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u4E3A\u52A0\u5FEB\u63A8\u8FDB\u5F90\u6C47\u4EEA\u5668\u4EEA\u8868\u9886\u57DF\u7684\u6280\u672F\u521B\u65B0\u4E0E\u4EA7\u4E1A\u5316\u5E94\u7528\uFF0C\u5B8C\u5584\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u751F\u6001\u4F53\u7CFB\uFF0C\u6253\u9020\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u96C6\u7FA4\u548C\u521B\u65B0\u7B56\u6E90\u9AD8\u5730 \uFF0C\u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u8D77\u8349\u4E86\u300A \u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u5B9E\u65BD\u610F\u89C1\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09 \u300B\uFF0C\u73B0\u516C\u5F00\u5F81\u6C42\u516C\u4F17\u610F\u89C1 \u3002 \u6B64\u6B21\u516C\u5F00\u5F81\u6C42\u610F\u89C1\u65F6\u95F4\u4E3A202 5 \u5E74 3 \u6708 3 \u65E5-202 5 \u5E74 4 \u6708 3 \u65E5\u3002\u516C\u4F17\u53EF\u4EE5\u901A\u8FC7\u4EE5\u4E0B\u9014\u5F84\u63D0\u51FA\u610F\u89C1\uFF1A 1\u3001\u7535\u5B50\u90AE\u4EF6\u8BF7\u53D1\u9001\u81F3\uFF1A liang@xh.sh.cn 2\u3001\u4FE1\u4EF6\u8BF7\u5BC4\u81F3\uFF1A\u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u6F15\u6EAA\u5317\u8DEF3\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c0692292eab01955b0b781d1d69.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-03-03_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u5B9E\u65BD\u610F\u89C1\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-03-03_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u5B9E\u65BD\u610F\u89C1\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2025-03-03_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5173\u4E8E\u4FC3\u8FDB\u5F90\u6C47\u533A\u4EEA\u5668\u4EEA\u8868\u4EA7\u4E1A\u53D1\u5C55\u7684\u5B9E\u65BD\u610F\u89C1\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/original.html",
        hash: "1e1ec168a1d4a25b0ba591de8e0adfea3fde66ea1d35aad96bdba1eccca95bad",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2024-f32472da",
        title: "\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u63A8\u52A8\u751F\u547D\u5065\u5EB7\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "\u6CAA\u5E9C\u529E\u89C4\u30142024\u30159\u53F7",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u5177\u8EAB\u667A\u80FD",
          "\u4EBA\u5DE5\u667A\u80FD"
        ],
        business_line: [
          "\u672C\u4F53",
          "\u6570\u636E"
        ],
        publish_date: "2024-12-06",
        effective_date: "",
        deadline: "2025-01-05",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u76EE\u524D\uFF0C\u5F90\u6C47\u533A\u79D1\u59D4\u6B63\u5728\u8FDB\u884C\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u63A8\u52A8\u751F\u547D\u5065\u5EB7\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u7684\u5236\u5B9A\u5DE5\u4F5C\u3002\u4E3A\u8D2F\u5F7B\u843D\u5B9E\u300A\u5173\u4E8E\u652F\u6301\u751F\u7269\u533B\u836F\u4EA7\u4E1A\u5168\u94FE\u6761\u521B\u65B0\u53D1\u5C55\u7684\u82E5\u5E72\u610F\u89C1\u300B\uFF08\u6CAA\u5E9C\u529E\u89C4\u30142024\u30159\u53F7\uFF09\u7B49\u6587\u4EF6\u7CBE\u795E\uFF0C\u63A8\u52A8\u751F\u547D\u5065\u5EB7\u5168\u4EA7\u4E1A\u94FE\u5F00\u653E\u521B\u65B0\uFF0C\u6253\u9020\u5177\u6709\u56FD\u9645\u5F71\u54CD\u529B\u7684\u751F\u547D\u5065\u5EB7\u4EA7\u4E1A\u96C6\u7FA4\uFF0C\u4FC3\u8FDB\u5F90\u6C47\u751F\u547D\u5065\u5EB7\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\uFF0C\u5728\u300A\u5173\u4E8E\u8FDB\u4E00\u6B65\u63A8\u52A8\u5F90\u6C47\u533A\u751F\u547D\u5065\u5EB7\u4EA7\u4E1A\u9AD8\u8D28\u91CF\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\u300B\uFF08\u5F90\u79D1\u59D4\u89C4\u30142022\u30154\u53F7\uFF09\u57FA\u7840\u4E0A\uFF0C\u7814\u7A76\u4FEE\u8BA2\u5F62\u6210\u4E86\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u63A8\u52A8\u751F\u547D\u5065\u5EB7\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u610F\u89C1\uFF08\u5F81\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c0692292eab019468a7d96612af.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-12-06_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u63A8\u52A8\u751F\u547D\u5065\u5EB7\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-12-06_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u63A8\u52A8\u751F\u547D\u5065\u5EB7\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-12-06_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u63A8\u52A8\u751F\u547D\u5065\u5EB7\u4EA7\u4E1A\u53D1\u5C55\u7684\u82E5\u5E72\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/original.html",
        hash: "f32472dac89f1b7518cbda824fbe5fcf6e1619e6040cf408c0f77629011a6037",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2024-5b118ca8",
        title: "\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "\u5F90\u79D1\u59D4\u89C4\u30142024\u30151\u53F7",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2024-12-06",
        effective_date: "",
        deadline: "2025-01-05",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u76EE\u524D\uFF0C\u5F90\u6C47\u533A\u79D1\u59D4\u6B63\u5728\u8FDB\u884C\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u7684\u5236\u5B9A\u5DE5\u4F5C\u3002\u4E3A\u52A0\u5FEB\u63A8\u8FDB\u5F90\u6C47\u5408\u6210\u751F\u7269\u9886\u57DF\u7684\u6280\u672F\u521B\u65B0\u4E0E\u4EA7\u4E1A\u5316\u5E94\u7528\uFF0C\u5B8C\u5584\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u751F\u6001\u4F53\u7CFB\uFF0C\u6253\u9020\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u96C6\u7FA4\u548C\u521B\u65B0\u7B56\u6E90\u9AD8\u5730\uFF0C\u5236\u5B9A\u672C\u610F\u89C1\u3002 \u73B0\u5C06\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u516C\u5F00\u5F81\u6C42\u516C\u4F17\u610F\u89C1\uFF0C\u5E0C\u671B\u5E02\u6C11\u548C\u5404\u5355\u4F4D\u63D0\u51FA\u5B9D\u8D35\u7684\u610F\u89C1\u548C\u5EFA\u8BAE\u3002\u6709\u5173\u4E8B\u5B9C\u544A\u77E5\u5982\u4E0B: \u4E00\u3001\u5E02\u6C11\u548C\u5404\u6709\u5173\u5355\u4F4D\u53EF\u4EE5\u5C06\u4E66\u9762\u610F\u89C1\u76F4\u63A5\u5BC4\u9001\u5F90\u6C47\u533A\u79D1\u59D4\uFF0C\u4E5F\u53EF\u4EE5\u53D1\u9001\u7535\u5B50\u90AE\u4EF6\u3002 \u6765\u4FE1\u5730\u5740:\u4E0A\u6D77\u5E02\u5F90\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c0692292eab019468a560a312ad.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-12-06_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-12-06_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-12-06_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8349\u6848\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/original.html",
        hash: "5b118ca86ccd6749045a7f6d2dfdce741d0dfc13d3145bf818a972debb459956",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2024-30f4fc9f",
        title: "\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u57F9\u80B2\u79D1\u6280\u9886\u519B\u4F01\u4E1A\u7684\u5B9E\u65BD\u610F\u89C1(\u8349\u6848)\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u6570\u636E\u8981\u7D20",
          "\u8D22\u653F\u91D1\u878D"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2024-12-06",
        effective_date: "",
        deadline: "2025-01-05",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u76EE\u524D\uFF0C\u5F90\u6C47\u533A\u79D1\u59D4\u6B63\u5728\u8FDB\u884C\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u57F9\u80B2\u79D1\u6280\u9886\u519B\u4F01\u4E1A\u7684\u5B9E\u65BD\u610F\u89C1(\u8349\u6848)\u300B\u7684\u5236\u5B9A\u5DE5\u4F5C\u3002\u4E3A\u6DF1\u5165\u5B9E\u65BD\u521B\u65B0\u9A71\u52A8\u53D1\u5C55\u6218\u7565\uFF0C\u52A0\u5FEB\u5EFA\u8BBE\u5177\u6709\u5168\u7403\u5F71\u54CD\u529B\u7684\u79D1\u6280\u521B\u65B0\u4E2D\u5FC3\uFF0C\u652F\u6301\u4F01\u4E1A\u52A0\u5927\u7814\u53D1\u6295\u5165\u529B\u5EA6\uFF0C\u63A8\u52A8\u9AD8\u65B0\u6280\u672F\u4F01\u4E1A\u6301\u7EED\u589E\u957F\uFF0C\u52A0\u5FEB\u57F9\u80B2\u79D1\u6280\u9886\u519B\u4F01\u4E1A\uFF0C\u63D0\u5347\u4F01\u4E1A\u6574\u4F53\u521B\u65B0\u80FD\u7EA7\uFF0C\u5927\u529B\u652F\u6301\u9AD8\u6210\u957F\u578B\u79D1\u6280\u4F01\u4E1A\u68AF\u961F\u5EFA\u8BBE\uFF0C\u53D1\u5C55\u65B0\u8D28\u751F\u4EA7\u529B\uFF0C\u6253\u9020\u9AD8\u8D28\u91CF\u53D1\u5C55\u5F3A\u52B2\u589E\u957F\u6781\uFF0C\u7ED3\u5408\u672C\u533A\u5B9E\u9645\uFF0C\u8D77\u8349\u5236\u5B9A\u8BE5\u5B9E\u65BD\u610F\u89C1\u3002 \u73B0\u5C06\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u57F9\u80B2\u79D1\u6280\u9886\u519B\u4F01\u4E1A\u7684\u5B9E\u65BD\u610F\u89C1(\u8349\u6848)\u300B\u516C\u5F00\u5F81\u6C42\u516C\u4F17\u610F\u89C1\uFF0C\u5E0C\u671B\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c0692292eab01946789aaff12a9.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-12-06_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u57F9\u80B2\u79D1\u6280\u9886\u519B\u4F01\u4E1A\u7684\u5B9E\u65BD\u610F\u89C1(\u8349\u6848)\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-12-06_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u57F9\u80B2\u79D1\u6280\u9886\u519B\u4F01\u4E1A\u7684\u5B9E\u65BD\u610F\u89C1(\u8349\u6848)\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-12-06_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u52A0\u5FEB\u57F9\u80B2\u79D1\u6280\u9886\u519B\u4F01\u4E1A\u7684\u5B9E\u65BD\u610F\u89C1(\u8349\u6848)\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/original.html",
        hash: "30f4fc9faa5d0becbc42eced7e0374350755d388102a7dc5d53db5038b8884df",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2024-fce8cfdb",
        title: "\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8BD5\u884C\uFF09\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u4EBA\u5DE5\u667A\u80FD",
          "\u6570\u636E\u8981\u7D20"
        ],
        business_line: [
          "\u6570\u636E",
          "\u573A\u666F"
        ],
        publish_date: "2024-02-20",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u4E3A\u52A0\u5FEB\u63A8\u8FDB\u5F90\u6C47\u5408\u6210\u751F\u7269\u9886\u57DF\u7684\u6280\u672F\u521B\u65B0\u4E0E\u4EA7\u4E1A\u5316\u5E94\u7528\uFF0C\u5B8C\u5584\u4EA7\u4E1A\u751F\u6001\u4F53\u7CFB\uFF0C\u6253\u9020\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u96C6\u805A\u548C\u521B\u65B0\u7B56\u6E90\u9AD8\u5730\uFF0C\u6839\u636E\u300A\u4E0A\u6D77\u5E02\u52A0\u5FEB\u5408\u6210\u751F\u7269\u521B\u65B0\u7B56\u6E90\u6253\u9020\u9AD8\u7AEF\u751F\u7269\u5236\u9020\u4EA7\u4E1A\u96C6\u7FA4\u884C\u52A8\u65B9\u6848\uFF082023-2025\u5E74\uFF09\u300B\uFF0C\u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A\u8D77\u8349\u4E86\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8BD5\u884C\uFF09\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\uFF0C\u73B0\u516C\u5F00\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u3002 \u6B64\u6B21\u516C\u5F00\u5F81\u6C42\u610F\u89C1\u65F6\u95F4\u4E3A2024\u5E742\u670820\u65E5-2024\u5E743\u670819\u65E5\u3002\u516C\u4F17\u53EF\u4EE5\u901A\u8FC7\u4EE5\u4E0B\u9014\u5F84\u63D0\u51FA\u610F\u89C1\uFF1A 1 \u3001\u7535\u5B50\u90AE\u4EF6\u8BF7\u53D1\u9001\u81F3\uFF1Awan\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c068ad64f8c018dc5c0ddf92178.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-02-20_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8BD5\u884C\uFF09\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-02-20_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8BD5\u884C\uFF09\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2024-02-20_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u300A\u5F90\u6C47\u533A\u5173\u4E8E\u652F\u6301\u5408\u6210\u751F\u7269\u4EA7\u4E1A\u53D1\u5C55\u7684\u6276\u6301\u610F\u89C1\uFF08\u8BD5\u884C\uFF09\uFF08\u5F81\u6C42\u610F\u89C1\u7A3F\uFF09\u300B\u5F81\u6C42\u516C\u4F17\u610F\u89C1\u7684\u516C\u544A/original.html",
        hash: "fce8cfdb40a15aa5fcf5e177ed129215332a9c800852d24f3b5023e2ac1d07ac",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2023-7a89b3b5",
        title: "\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\u300B \u7684\u901A\u77E5",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "\u5F90\u79D1\u59D420231",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u539F\u6587",
        subtype: "\u5176\u4ED6",
        theme: [
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [],
        publish_date: "2023-03-27",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 1,
        summary: "\u5404\u6709\u5173\u5355\u4F4D\uFF1A \u4E3A\u52A0\u5F3A\u548C\u89C4\u8303\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\uFF0C\u63D0\u9AD8\u4E13\u9879\u8D44\u91D1\u4F7F\u7528\u6548\u76CA\uFF0C\u7279\u5236\u5B9A\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\u300B\u3002\u73B0\u5370\u53D1\u7ED9\u4F60\u4EEC\uFF0C\u8BF7\u9075\u7167\u6267\u884C\u3002 \u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A 2023 \u5E74 2 \u6708 21 \u65E5",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/255/8a4c0c068ad64f8c018bc7ca9b810dd1.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2023-03-27_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\u300B_\u7684\u901A\u77E5",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2023-03-27_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\u300B_\u7684\u901A\u77E5/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u539F\u6587/2023-03-27_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u5370\u53D1\u300A\u5F90\u6C47\u533A\u79D1\u6280\u521B\u65B0\u53D1\u5C55\u4E13\u9879\u8D44\u91D1\u7BA1\u7406\u529E\u6CD5\u300B_\u7684\u901A\u77E5/original.html",
        hash: "7a89b3b5bdb08993273984934af96db920a7ee6fdbaf27e30d2d28c841fe3094",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      },
      {
        doc_id: "DIST-2021-96582c14",
        title: "\u5173\u4E8E\u63D0\u4EA4\u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u4EA7\u4E1A\u521B\u65B0\u793A\u8303\u4E13\u9898\u9AD8\u8D28\u91CF\u4E13\u9879\u7533\u62A5\u9879\u76EE\u7684\u62A5\u544A",
        issuer: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        doc_number: "\u5F90\u79D1\u59D4202169",
        level: "\u533A\u7EA7\u56ED\u533A",
        type: "\u7533\u62A5",
        subtype: "\u7533\u62A5",
        theme: [
          "\u6807\u51C6",
          "\u79D1\u6280\u521B\u65B0"
        ],
        business_line: [
          "\u573A\u666F"
        ],
        publish_date: "2021-12-31",
        effective_date: "",
        deadline: "",
        status: "\u5F85\u7814\u5224",
        priority: 5,
        summary: "\u9996\u9875 / \u653F\u52A1\u516C\u5F00 / \u516C\u5F00\u4FE1\u606F / \u59D4\u529E\u5C40 / \u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A / \u7EFC\u5408\u653F\u52A1 / \u653F\u7B56\u6587\u4EF6 / \u5176\u4ED6\u653F\u7B56\u6587\u4EF6 \u7D22\u5F15\u53F7 : SY0024364730202100120 \u4E3B\u9898\u5206\u7C7B : \u79D1\u6280 \u53D1\u5E03\u673A\u6784 : \u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u79D1\u5B66\u6280\u672F\u59D4\u5458\u4F1A \u53D1\u6587\u5B57\u53F7 : \u5F90\u79D1\u59D4\u30142021\u301569\u53F7 \u516C\u5F00\u5C5E\u6027 : \u4E3B\u52A8\u516C\u5F00 \u516C\u5F00\u6E20\u9053 : \u7F51\u7AD9 \u5173\u4E8E\u63D0\u4EA4\u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u4EA7\u4E1A\u521B\u65B0\u793A\u8303\u4E13\u9898\u9AD8\u8D28\u91CF\u4E13\u9879\u7533\u62A5\u9879\u76EE\u7684\u62A5\u544A \u53D1\u5E03\u65F6\u95F4\uFF1A 2021-12-31 \u6B64\u6587\u90E8\u5206\u516C\u5F00 \u5206\u4EAB\uFF1A \u6536\u2026",
        source_url: "https://www.xuhui.gov.cn/zhengwu/gkxx/wbj/xhqkxjsjswyh/zhzw/zcwj/qtzcwj/2026/256/8a4c0c06829b645701829b6b35c54c60.html",
        source_name: "\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6",
        source_tier: "L1",
        folder: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2021-12-31_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u63D0\u4EA4\u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u4EA7\u4E1A\u521B\u65B0\u793A\u8303\u4E13\u9898\u9AD8\u8D28\u91CF\u4E13\u9879\u7533\u62A5\u9879\u76EE\u7684\u62A5\u544A",
        path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2021-12-31_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u63D0\u4EA4\u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u4EA7\u4E1A\u521B\u65B0\u793A\u8303\u4E13\u9898\u9AD8\u8D28\u91CF\u4E13\u9879\u7533\u62A5\u9879\u76EE\u7684\u62A5\u544A/content.md",
        original_path: "04_\u533A\u7EA7\u56ED\u533A/\u7533\u62A5/2021-12-31_\u5F90\u6C47\u533A\xB7\u653F\u7B56\u6587\u4EF6_\u5173\u4E8E\u63D0\u4EA4\u4E0A\u6D77\u5E02\u5F90\u6C47\u533A\u4EA7\u4E1A\u521B\u65B0\u793A\u8303\u4E13\u9898\u9AD8\u8D28\u91CF\u4E13\u9879\u7533\u62A5\u9879\u76EE\u7684\u62A5\u544A/original.html",
        hash: "96582c14089a51461038ad86fb5061437f538cb4d797193514c601e466c1572f",
        version: "v1",
        first_seen: "2026-11-16",
        imported_at: "2026-11-16",
        updated_at: "2026-11-16"
      }
    ]
  };

  // src/panel/main.js
  var LIB_ROOT = "\u653F\u5E9C\u4E8B\u52A1/2026-11-\u653F\u7B56\u76D1\u6D4B\u5DE5\u4F5C\u53F0/\u653F\u7B56\u5E93";
  var INDEX_PATH = `${LIB_ROOT}/00_\u7D22\u5F15/index.json`;
  var ANNOTATIONS_PATH = `${LIB_ROOT}/00_\u7D22\u5F15/annotations.json`;
  var NOTES_PATH = "\u653F\u5E9C\u4E8B\u52A1/2026-11-\u653F\u7B56\u76D1\u6D4B\u5DE5\u4F5C\u53F0/extension/data/notes.json";
  var QUAL_PATH = "\u653F\u5E9C\u4E8B\u52A1/2026-11-\u653F\u7B56\u76D1\u6D4B\u5DE5\u4F5C\u53F0/extension/data/qualifications.json";
  var LOCAL_BASE = "http://127.0.0.1:17865/";
  var PREVIEW_INDEX = "../../\u653F\u7B56\u5E93/00_\u7D22\u5F15/index.json";
  var PREVIEW_ANNOTATIONS = "../../\u653F\u7B56\u5E93/00_\u7D22\u5F15/annotations.json";
  var PREVIEW_NOTES = "../data/notes.json";
  var PREVIEW_QUAL = "../data/qualifications.json";
  var host = connectHost();
  var md = new MarkdownItCallable({ html: false, linkify: true, breaks: false });
  var TABS = [
    { id: "today", label: "\u4ECA\u65E5" },
    { id: "library", label: "\u653F\u7B56\u5E93" },
    { id: "apply", label: "\u7533\u62A5" },
    { id: "reports", label: "\u62A5\u544A" },
    { id: "settings", label: "\u8BBE\u7F6E" }
  ];
  var QUAL_LEVELS = [
    { id: "all", label: "\u5168\u90E8" },
    { id: "\u533A\u7EA7", label: "\u533A\u7EA7" },
    { id: "\u5E02\u7EA7", label: "\u5E02\u7EA7" },
    { id: "\u56FD\u5BB6\u7EA7", label: "\u56FD\u5BB6\u7EA7" }
  ];
  var QUAL_STATUSES = ["\u5168\u90E8", "\u5DF2\u5B8C\u6210", "\u590D\u6838\u4E2D", "\u7533\u62A5\u4E2D", "\u7B79\u5907", "\u672A\u542F\u52A8", "\u5F85\u6838\u5B9E", "\u5DF2\u5931\u6548"];
  var LEVELS = [
    { id: "all", label: "\u5168\u90E8" },
    { id: "\u56FD\u5BB6", label: "\u56FD\u5BB6" },
    { id: "\u90E8\u59D4", label: "\u90E8\u59D4" },
    { id: "\u4E0A\u6D77", label: "\u4E0A\u6D77" },
    { id: "\u533A\u7EA7\u56ED\u533A", label: "\u533A\u7EA7\u56ED\u533A" },
    { id: "\u7814\u7A76", label: "\u7814\u7A76" }
  ];
  var TYPES = [
    { id: "all", label: "\u5168\u90E8" },
    { id: "\u539F\u6587", label: "\u539F\u6587" },
    { id: "\u65B0\u95FB", label: "\u65B0\u95FB" },
    { id: "\u89E3\u8BFB", label: "\u89E3\u8BFB" },
    { id: "\u6570\u636E", label: "\u6570\u636E" },
    { id: "\u7533\u62A5", label: "\u7533\u62A5" },
    { id: "\u7ADE\u54C1", label: "\u7ADE\u54C1" }
  ];
  var STATUSES = ["\u5168\u90E8", "\u5F85\u7814\u5224", "\u53EF\u7533\u62A5", "\u8DDF\u8FDB\u4E2D", "\u5DF2\u8BFB", "\u5DF2\u5F52\u6863", "\u8349\u7A3F"];
  var TIMES = [
    { id: "all", label: "\u5168\u90E8\u65F6\u95F4" },
    { id: "7d", label: "\u8FD1 7 \u5929" },
    { id: "30d", label: "\u8FD1 30 \u5929" },
    { id: "year", label: "\u4ECA\u5E74" }
  ];
  var REPORT_TYPES = [
    { id: "all", label: "\u5168\u90E8\u62A5\u544A" },
    { id: "\u5468\u62A5", label: "\u5468\u62A5" },
    { id: "\u6708\u62A5", label: "\u6708\u62A5" },
    { id: "\u4E13\u9898", label: "\u4E13\u9898" },
    { id: "\u5411\u4E0A\u7B80\u62A5", label: "\u5411\u4E0A\u7B80\u62A5" }
  ];
  var state = {
    tab: "today",
    level: "all",
    type: "all",
    status: "\u5168\u90E8",
    time: "all",
    reportType: "all",
    search: "",
    selectedId: "",
    editing: false,
    draft: { summary: "", judgment: "", status: "\u5F85\u7814\u5224" },
    docs: [],
    annotations: {},
    notes: [],
    generatedAt: "",
    loaded: false,
    preview: true,
    statusMessage: "\u6B63\u5728\u8FDE\u63A5 OpenChamber\u2026",
    contentCache: /* @__PURE__ */ new Map(),
    currentContent: "",
    contentLoading: false,
    contentError: "",
    directory: "",
    session: null,
    surface: "panel",
    qualifications: [],
    qualRevision: 0,
    qualUpdatedAt: "",
    qualXmind: null,
    qualError: "",
    qualId: "",
    qualScroll: 0,
    qualMap: "",
    qualLevel: "all",
    qualStatus: "\u5168\u90E8"
  };
  var root = document.querySelector("#root");
  root.innerHTML = `
  <div class="app">
    <header class="top">
      <div class="brand">
        <span class="mark">\u25A6</span>
        <span class="brand-name">\u5DE5\u4F5C\u53F0</span>
        <span class="preview-badge" id="preview-badge" hidden>\u9884\u89C8</span>
      </div>
      <input id="search" class="search" type="search" placeholder="\u641C\u7D22\u6807\u9898\u3001\u6587\u53F7\u3001\u53D1\u6587\u673A\u5173\u3001\u5173\u952E\u8BCD\u2026" aria-label="\u641C\u7D22\u653F\u7B56\u5E93" title="\u641C\u7D22\uFF08\u6309 /\uFF09" />
      <button id="refresh" class="btn ghost" type="button" title="\u91CD\u65B0\u8BFB\u53D6\u653F\u7B56\u5E93\u7D22\u5F15">\u5237\u65B0</button>
      <button id="close" class="btn ghost close" type="button" aria-label="\u5173\u95ED" title="\u5173\u95ED">\u2715</button>
    </header>
    <nav id="tabs" class="tabs" role="tablist" aria-label="\u5DE5\u4F5C\u53F0\u89C6\u56FE"></nav>
    <div id="filters" class="filters"></div>
    <main id="main" class="main" role="tabpanel" aria-labelledby="tab-today"></main>
    <footer class="foot">
      <span id="status"></span>
      <span id="meta"></span>
    </footer>
  </div>
  <div id="toast" class="toast" role="status" aria-live="polite" hidden></div>
`;
  var els = {
    tabs: document.querySelector("#tabs"),
    filters: document.querySelector("#filters"),
    main: document.querySelector("#main"),
    search: document.querySelector("#search"),
    refresh: document.querySelector("#refresh"),
    close: document.querySelector("#close"),
    status: document.querySelector("#status"),
    meta: document.querySelector("#meta"),
    previewBadge: document.querySelector("#preview-badge"),
    toast: document.querySelector("#toast")
  };
  function el(tag, className, text2) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text2 !== void 0 && text2 !== null) node.textContent = String(text2);
    return node;
  }
  function today() {
    const date = /* @__PURE__ */ new Date();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }
  function parseDate(value) {
    if (!value) return null;
    const date = /* @__PURE__ */ new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  function daysAgo(value) {
    const date = parseDate(value);
    if (!date) return 9999;
    const now = /* @__PURE__ */ new Date();
    now.setHours(0, 0, 0, 0);
    return Math.round((now.getTime() - date.getTime()) / 864e5);
  }
  function daysUntil(value) {
    const date = parseDate(value);
    if (!date) return 9999;
    const now = /* @__PURE__ */ new Date();
    now.setHours(0, 0, 0, 0);
    return Math.round((date.getTime() - now.getTime()) / 864e5);
  }
  function annotationFor(doc) {
    return state.annotations[doc.doc_id] || {};
  }
  function docSummary(doc) {
    return annotationFor(doc).summary || doc.summary || "\uFF08\u6682\u65E0\u6458\u8981\uFF09";
  }
  function docJudgment(doc) {
    return annotationFor(doc).judgment || "";
  }
  function docStatus(doc) {
    return annotationFor(doc).status || doc.status || "\u5F85\u7814\u5224";
  }
  function statusTone2(status) {
    if (status === "\u5F85\u7814\u5224" || status === "\u8349\u7A3F") return "warn";
    if (status === "\u53EF\u7533\u62A5" || status === "\u8DDF\u8FDB\u4E2D") return "info";
    if (status === "\u5DF2\u8BFB") return "ok";
    if (status === "\u5DF2\u5F52\u6863") return "muted";
    return "muted";
  }
  function qualTone(status) {
    if (status === "\u5DF2\u5B8C\u6210") return "ok";
    if (status === "\u590D\u6838\u4E2D" || status === "\u7533\u62A5\u4E2D") return "info";
    if (status === "\u7B79\u5907" || status === "\u5F85\u6838\u5B9E") return "warn";
    return "muted";
  }
  function sourceHref(s) {
    if (s?.url) return s.url;
    if (s?.path) return LOCAL_BASE + encodeURI(s.path.replaceAll("\\", "/"));
    return "#";
  }
  function qualMatches(q) {
    if (state.qualLevel !== "all" && q.level !== state.qualLevel) return false;
    if (state.qualStatus !== "\u5168\u90E8" && q.status !== state.qualStatus) return false;
    const query = state.search.trim().toLowerCase();
    if (!query) return true;
    return [
      q.id,
      q.name,
      q.short_name,
      q.issuer,
      q.authority,
      ...(q.conditions || []).map((c) => c.text),
      ...(q.sources || []).map((s) => `${s.label} ${s.doc_number || ""}`)
    ].join(" ").toLowerCase().includes(query);
  }
  function sortQuals(items, bucket) {
    return items.slice().sort((a, b) => {
      if (bucket === "held") {
        return String(a.review?.due || "9999").localeCompare(String(b.review?.due || "9999")) || a.name.localeCompare(b.name, "zh-CN");
      }
      return String(a.earliest?.from || "9999").localeCompare(String(b.earliest?.from || "9999")) || (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name, "zh-CN");
    });
  }
  function policyDocs() {
    return state.docs.filter((doc) => doc.type !== "\u62A5\u544A");
  }
  function reportDocs() {
    return state.docs.filter((doc) => doc.type === "\u62A5\u544A");
  }
  function matchesTime(doc) {
    if (state.time === "all") return true;
    const age = daysAgo(doc.publish_date);
    if (state.time === "7d") return age <= 7;
    if (state.time === "30d") return age <= 30;
    if (state.time === "year") return String(doc.publish_date || "").startsWith(String((/* @__PURE__ */ new Date()).getFullYear()));
    return true;
  }
  function filteredDocs(docs) {
    const query = state.search.trim().toLowerCase();
    return docs.filter((doc) => {
      if (state.level !== "all" && doc.level !== state.level) return false;
      if (state.type !== "all" && doc.type !== state.type) return false;
      if (state.status !== "\u5168\u90E8" && docStatus(doc) !== state.status) return false;
      if (!matchesTime(doc)) return false;
      if (query) {
        const haystack = `${doc.title} ${doc.issuer} ${doc.doc_number} ${(doc.theme || []).join(" ")} ${(doc.business_line || []).join(" ")} ${docSummary(doc)}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }
  function recentDocs() {
    const docs = policyDocs().filter((doc) => daysAgo(doc.first_seen || doc.imported_at || doc.publish_date) <= 14);
    return (docs.length ? docs : policyDocs().slice(0, 8)).slice().sort((a, b) => {
      return (b.priority || 0) - (a.priority || 0) || String(b.publish_date).localeCompare(String(a.publish_date));
    });
  }
  function clearFilters() {
    state.level = "all";
    state.type = "all";
    state.status = "\u5168\u90E8";
    state.time = "all";
    state.search = "";
    els.search.value = "";
    render();
  }
  function chip(label, active, onClick) {
    const button = el("button", `chip${active ? " active" : ""}`, label);
    button.type = "button";
    button.setAttribute("aria-pressed", active ? "true" : "false");
    button.addEventListener("click", onClick);
    return button;
  }
  function badge(label, tone = "muted") {
    return el("span", `badge badge-${tone}`, label);
  }
  function renderTabs() {
    els.tabs.replaceChildren();
    const counts = {
      today: recentDocs().length,
      library: policyDocs().length,
      apply: state.qualifications.length
    };
    for (const tab of TABS) {
      const button = el("button", `tab${state.tab === tab.id ? " active" : ""}`);
      button.type = "button";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", state.tab === tab.id ? "true" : "false");
      button.id = `tab-${tab.id}`;
      button.setAttribute("aria-controls", "main");
      button.append(el("span", "tab-label", tab.label));
      if (counts[tab.id]) button.append(el("span", "tab-count", counts[tab.id]));
      button.addEventListener("click", () => {
        state.tab = tab.id;
        els.main.setAttribute("aria-labelledby", `tab-${tab.id}`);
        state.selectedId = "";
        state.editing = false;
        state.qualId = "";
        state.qualMap = "";
        state.search = "";
        els.search.value = "";
        syncSearchPlaceholder();
        render();
      });
      els.tabs.append(button);
    }
  }
  function selectControl(label, options, value, onChange) {
    const wrap = el("label", "select-wrap");
    wrap.append(el("span", "select-label", label));
    const select = el("select", "select");
    for (const option of options) {
      const item = typeof option === "string" ? { id: option, label: option } : option;
      const node = el("option", "", item.label);
      node.value = item.id;
      select.append(node);
    }
    select.value = value;
    select.addEventListener("change", () => onChange(select.value));
    wrap.append(select);
    return wrap;
  }
  function syncSearchPlaceholder() {
    const apply = state.tab === "apply";
    els.search.placeholder = apply ? "\u641C\u7D22\u8D44\u8D28\u3001\u6761\u4EF6\u3001\u6587\u53F7\u2026" : "\u641C\u7D22\u6807\u9898\u3001\u6587\u53F7\u3001\u53D1\u6587\u673A\u5173\u3001\u5173\u952E\u8BCD\u2026";
    els.search.setAttribute("aria-label", apply ? "\u641C\u7D22\u8D44\u8D28" : "\u641C\u7D22\u653F\u7B56\u5E93");
  }
  function renderFilters() {
    els.filters.replaceChildren();
    if (state.tab === "settings" || state.selectedId || state.qualId || state.qualMap) {
      els.filters.hidden = true;
      return;
    }
    els.filters.hidden = false;
    if (state.tab === "apply") {
      const row = el("div", "filter-row");
      row.append(el("span", "filter-label", "\u7EA7\u522B"));
      for (const level of QUAL_LEVELS) {
        row.append(chip(level.label, state.qualLevel === level.id, () => {
          state.qualLevel = level.id;
          renderFilters();
          renderMain();
        }));
      }
      const right2 = el("div", "filter-right");
      right2.append(
        selectControl("\u72B6\u6001", QUAL_STATUSES, state.qualStatus, (value) => {
          state.qualStatus = value;
          renderFilters();
          renderMain();
        }),
        el("span", "filter-count", `\u5171 ${state.qualifications.filter(qualMatches).length} \u9879`)
      );
      row.append(right2);
      els.filters.append(row);
      return;
    }
    if (state.tab === "reports") {
      const row = el("div", "filter-row");
      row.append(el("span", "filter-label", "\u62A5\u544A"));
      for (const type of REPORT_TYPES) {
        row.append(chip(type.label, state.reportType === type.id, () => {
          state.reportType = type.id;
          renderFilters();
          renderMain();
        }));
      }
      els.filters.append(row);
      return;
    }
    const levelRow = el("div", "filter-row");
    levelRow.append(el("span", "filter-label", "\u5C42\u7EA7"));
    for (const level of LEVELS) {
      levelRow.append(chip(level.label, state.level === level.id, () => {
        state.level = level.id;
        renderFilters();
        renderMain();
      }));
    }
    const typeRow = el("div", "filter-row");
    typeRow.append(el("span", "filter-label", "\u7C7B\u578B"));
    for (const type of TYPES) {
      typeRow.append(chip(type.label, state.type === type.id, () => {
        state.type = type.id;
        renderFilters();
        renderMain();
      }));
    }
    const right = el("div", "filter-right");
    right.append(
      selectControl("\u72B6\u6001", STATUSES, state.status, (value) => {
        state.status = value;
        renderFilters();
        renderMain();
      }),
      selectControl("\u65F6\u95F4", TIMES, state.time, (value) => {
        state.time = value;
        renderFilters();
        renderMain();
      }),
      el("span", "filter-count", `\u5171 ${filteredDocs(policyDocs()).length} \u6761`)
    );
    typeRow.append(right);
    els.filters.append(levelRow, typeRow);
  }
  function docList(docs, emptyTitle = "\u6CA1\u6709\u5339\u914D\u7684\u653F\u7B56") {
    if (!docs.length) {
      const empty = el("div", "empty");
      empty.append(el("div", "empty-title", emptyTitle), el("div", "empty-sub", "\u8C03\u6574\u5C42\u7EA7\u3001\u7C7B\u578B\u3001\u72B6\u6001\uFF0C\u6216\u6E05\u7A7A\u641C\u7D22\u3002"));
      const button = el("button", "btn small", "\u6E05\u7A7A\u7B5B\u9009");
      button.type = "button";
      button.addEventListener("click", clearFilters);
      empty.append(button);
      return empty;
    }
    const list2 = el("div", "doc-list");
    const head = el("div", "doc-head");
    for (const label of ["\u65E5\u671F", "\u5C42\u7EA7", "\u7C7B\u578B", "\u6807\u9898\u4E0E\u6458\u8981", "\u72B6\u6001", "\u673A\u5173"]) {
      head.append(el("span", "", label));
    }
    list2.append(head);
    for (const doc of docs) {
      const row = el("button", "doc-row");
      row.type = "button";
      row.append(
        el("span", "doc-date", doc.publish_date || "\u2014"),
        el("span", "doc-level", doc.level || "\u2014"),
        el("span", "doc-type", doc.type || "\u2014")
      );
      const main = el("span", "doc-main");
      main.append(
        el("span", "doc-title", doc.title),
        el("span", "doc-summary", docSummary(doc)),
        el("span", "doc-mobile-meta", `${doc.publish_date || "\u2014"} \xB7 ${doc.level || "\u2014"} \xB7 ${doc.type || "\u2014"} \xB7 ${doc.issuer || "\u2014"}`)
      );
      row.append(main, badge(docStatus(doc), statusTone2(docStatus(doc))), el("span", "doc-issuer", doc.issuer || "\u2014"));
      row.addEventListener("click", () => openDoc(doc.doc_id));
      list2.append(row);
    }
    return list2;
  }
  function statBlock(label, value) {
    const block2 = el("div", "stat");
    block2.append(el("span", "stat-num", String(value)), el("span", "stat-label", label));
    return block2;
  }
  function renderToday() {
    const recent = recentDocs();
    const pending = policyDocs().filter((doc) => docStatus(doc) === "\u5F85\u7814\u5224");
    const deadlines = policyDocs().filter((doc) => {
      const days = daysUntil(doc.deadline);
      return days >= 0 && days <= 7;
    });
    const highlights = recent.slice(0, 3);
    const filtered = filteredDocs(recent);
    const wrap = el("div", "page");
    const stats = el("div", "stats");
    stats.append(
      statBlock("\u8FD1 14 \u5929\u5165\u5E93", recent.length),
      statBlock("\u5F85\u7814\u5224", pending.length),
      statBlock("\u672C\u5468\u622A\u6B62", deadlines.length)
    );
    wrap.append(stats);
    if (highlights.length) {
      const section = el("section", "section");
      const head = el("div", "section-head");
      head.append(el("h2", "section-title", "\u4ECA\u65E5\u91CD\u70B9"), el("span", "section-note", "\u6309\u5C42\u7EA7\u3001\u7C7B\u578B\u548C\u65E5\u671F\u81EA\u52A8\u6311\u9009\uFF0C\u53EF\u70B9\u5F00\u7F16\u8F91\u6458\u8981"));
      section.append(head);
      const grid = el("div", "highlights");
      for (const doc of highlights) {
        const card = el("button", "highlight");
        card.type = "button";
        const top = el("span", "highlight-top");
        top.append(el("span", "highlight-meta", `${doc.level} \xB7 ${doc.type} \xB7 ${doc.publish_date || ""}`), badge(docStatus(doc), statusTone2(docStatus(doc))));
        card.append(top, el("span", "highlight-title", doc.title), el("span", "highlight-summary", docSummary(doc)));
        card.addEventListener("click", () => openDoc(doc.doc_id));
        grid.append(card);
      }
      section.append(grid);
      wrap.append(section);
    }
    const feed = el("section", "section");
    const feedHead = el("div", "section-head");
    feedHead.append(el("h2", "section-title", "\u4FE1\u606F\u6D41"), el("span", "section-note", `${filtered.length} \u6761`));
    feed.append(feedHead, docList(filtered, "\u8FD1 14 \u5929\u6CA1\u6709\u5339\u914D\u7684\u653F\u7B56"));
    wrap.append(feed);
    return wrap;
  }
  function renderLibrary() {
    const docs = filteredDocs(policyDocs());
    const wrap = el("div", "page");
    const head = el("div", "page-head");
    head.append(el("h1", "page-title", "\u653F\u7B56\u5E93"), el("span", "page-note", `\u5171 ${docs.length} \u6761 \xB7 \u7D22\u5F15 ${state.generatedAt || "\u2014"}`));
    wrap.append(head, docList(docs));
    return wrap;
  }
  function renderReports() {
    const docs = reportDocs().filter((doc) => state.reportType === "all" || doc.subtype === state.reportType);
    const wrap = el("div", "page");
    const head = el("div", "page-head");
    head.append(el("h1", "page-title", "\u62A5\u544A"), el("span", "page-note", `${docs.length} \u4EFD \xB7 \u5B58\u5728 ${LIB_ROOT}/06_\u62A5\u544A\u8F93\u51FA`));
    wrap.append(head);
    if (!docs.length) {
      const empty = el("div", "empty");
      empty.append(el("div", "empty-title", "\u8FD8\u6CA1\u6709\u62A5\u544A"), el("div", "empty-sub", "\u5468\u62A5\u3001\u6708\u62A5\u3001\u4E13\u9898\u548C\u5411\u4E0A\u7B80\u62A5\u653E\u5728\u653F\u7B56\u5E93\u7684 06_\u62A5\u544A\u8F93\u51FA \u91CC\uFF0C\u751F\u6210\u540E\u4F1A\u81EA\u52A8\u8FDB\u5165\u7D22\u5F15\u3002"));
      wrap.append(empty);
    } else {
      wrap.append(docList(docs, "\u8FD8\u6CA1\u6709\u62A5\u544A"));
    }
    return wrap;
  }
  function settingCard(title, rows, actions = []) {
    const card = el("div", "setting-card");
    card.append(el("h3", "", title));
    for (const [label, value] of rows) {
      const row = el("div", "setting-row");
      row.append(el("span", "setting-key", label), el("span", "setting-value", value));
      card.append(row);
    }
    if (actions.length) {
      const bar = el("div", "setting-actions");
      for (const action of actions) bar.append(action);
      card.append(bar);
    }
    return card;
  }
  function renderSettings() {
    const directory = state.directory || "D:\\moushen";
    const libraryPath = `${directory}\\${LIB_ROOT.replaceAll("/", "\\")}`;
    const indexCount = policyDocs().length;
    const reportCount = reportDocs().length;
    const wrap = el("div", "page settings");
    const head = el("div", "page-head");
    head.append(el("h1", "page-title", "\u8BBE\u7F6E"), el("span", "page-note", "\u653F\u7B56\u5E93\u8DEF\u5F84\u3001\u7D22\u5F15\u3001\u672C\u5730\u539F\u4EF6\u548C\u5FEB\u6377\u952E"));
    wrap.append(head);
    const reload = el("button", "btn small", "\u91CD\u65B0\u8BFB\u53D6\u7D22\u5F15");
    reload.type = "button";
    reload.addEventListener("click", () => void loadData());
    const copyPath = el("button", "btn small", "\u590D\u5236\u5E93\u8DEF\u5F84");
    copyPath.type = "button";
    copyPath.addEventListener("click", () => void copyText(libraryPath));
    wrap.append(settingCard("\u653F\u7B56\u5E93", [
      ["\u8DEF\u5F84", libraryPath],
      ["\u7D22\u5F15", `${indexCount} \u6761\u653F\u7B56 / \u8D44\u6599 \xB7 ${reportCount} \u4EFD\u62A5\u544A`],
      ["\u7D22\u5F15\u65F6\u95F4", state.generatedAt || "\u2014"],
      ["\u7D22\u5F15\u6587\u4EF6", `${LIB_ROOT}/00_\u7D22\u5F15/index.json`]
    ], [reload, copyPath]));
    const copyServer = el("button", "btn small", "\u590D\u5236\u670D\u52A1\u5730\u5740");
    copyServer.type = "button";
    copyServer.addEventListener("click", () => void copyText(LOCAL_BASE));
    wrap.append(settingCard("\u672C\u5730\u539F\u4EF6", [
      ["\u670D\u52A1\u5730\u5740", LOCAL_BASE],
      ["\u542F\u52A8\u65B9\u5F0F", "\u5728\u653F\u7B56\u5E93\u6839\u76EE\u5F55\u53CC\u51FB\u201C\u542F\u52A8\u653F\u7B56\u5E93\u670D\u52A1.cmd\u201D\uFF0C\u6216\u8FD0\u884C node \u653F\u7B56\u5E93/00_\u5DE5\u5177/serve-library.mjs"],
      ["\u8BF4\u660E", "PDF/HTML \u901A\u8FC7\u672C\u673A 127.0.0.1 \u6253\u5F00\uFF1B\u670D\u52A1\u672A\u542F\u52A8\u65F6\uFF0C\u6D4F\u89C8\u5668\u4F1A\u63D0\u793A\u65E0\u6CD5\u8FDE\u63A5\u3002"]
    ], [copyServer]));
    const copyCommand = el("button", "btn small", "\u590D\u5236\u7D22\u5F15\u547D\u4EE4");
    copyCommand.type = "button";
    copyCommand.addEventListener("click", () => void copyText("python \u653F\u7B56\u5E93/00_\u5DE5\u5177/import_existing.py"));
    wrap.append(settingCard("\u91C7\u96C6\u4E0E\u7D22\u5F15", [
      ["\u4FE1\u6E90\u914D\u7F6E", `${LIB_ROOT}/00_\u7D22\u5F15/sources.yaml`],
      ["\u5B9A\u65F6\u91C7\u96C6", `${LIB_ROOT}/00_\u91C7\u96C6/collect.py`],
      ["\u91C7\u96C6\u8282\u594F", `${LIB_ROOT}/00_\u91C7\u96C6/schedule.yaml\uFF08\u6BCF\u5929 21:00\uFF09`],
      ["\u8BA1\u5212\u4EFB\u52A1", "MoushenPolicyCollector\uFF08\u6BCF\u5929 21:00 \u5168\u91CF\u8DD1\uFF09"],
      ["\u9996\u6B21\u5BFC\u5165", `${LIB_ROOT}/00_\u5DE5\u5177/import_existing.py`],
      ["\u589E\u91CF\u65E5\u5FD7", `${LIB_ROOT}/00_\u7D22\u5F15/changes.csv`],
      ["\u7F16\u8F91\u4FDD\u5B58", `${LIB_ROOT}/00_\u7D22\u5F15/annotations.json \xB7 _\u5DE5\u4F5C\u53F0/<doc_id>.md`]
    ], [copyCommand]));
    wrap.append(settingCard("\u5FEB\u6377\u64CD\u4F5C", [
      ["\u641C\u7D22", "/"],
      ["\u6E05\u7A7A\u641C\u7D22 / \u8FD4\u56DE", "Esc"],
      ["\u4FDD\u5B58\u7F16\u8F91", "Ctrl / Cmd + S"]
    ]));
    wrap.append(settingCard("\u5F00\u53D1\u8005", [
      ["\u5DE5\u4F5C\u53F0\u5DE5\u5177", "workbench_list / read / write"],
      ["\u653F\u7B56\u5E93\u5DE5\u5177", "library_search / library_read\uFF08OpenCode \u63D2\u4EF6\uFF09"],
      ["\u8D44\u8D28\u5DE5\u5177", "qualification_list / read / write\uFF08OpenCode \u63D2\u4EF6\uFF09"],
      ["\u8D44\u8D28\u6570\u636E", "data/qualifications.json \xB7 qualification-registry/v1"],
      ["\u7D22\u5F15 schema", "policy-library-index/v1"]
    ]));
    return wrap;
  }
  var QUAL_XMIND_SVG = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><rect x="1" y="6.5" width="3.5" height="3" rx="1"/><rect x="11" y="1.5" width="3.5" height="3" rx="1"/><rect x="11" y="6.5" width="3.5" height="3" rx="1"/><rect x="11" y="11.5" width="3.5" height="3" rx="1"/><path d="M4.5 8h2.2V3h4.3M6.7 8h4.3M6.7 8v5h4.3"/></svg>';
  function xmindIcon() {
    const holder = el("span");
    holder.innerHTML = QUAL_XMIND_SVG;
    return holder.firstElementChild;
  }
  function absXmindPath() {
    const x = state.qualXmind;
    if (!x?.path) return "";
    const base2 = state.directory || "D:\\moushen";
    return `${base2}\\${x.path.replaceAll("/", "\\")}`;
  }
  var MAP_HTML_REL = "\u653F\u5E9C\u4E8B\u52A1/2026-11-\u653F\u7B56\u76D1\u6D4B\u5DE5\u4F5C\u53F0/out/qualification-map.html";
  function openMapHtml(id = "") {
    const base2 = state.directory || "D:\\moushen";
    const abs = `${base2}\\${MAP_HTML_REL.replaceAll("/", "\\")}`;
    const url = `file:///${abs.replaceAll("\\", "/")}${id ? `#${encodeURIComponent(id)}` : ""}`;
    host.openUrl(url).catch(() => copyText(abs).then(() => toast("HTML \u8DEF\u5F84\u5DF2\u590D\u5236\uFF0C\u7528\u6D4F\u89C8\u5668\u6253\u5F00")));
  }
  function openXmind() {
    const x = state.qualXmind;
    if (!x?.path) {
      toast("\u8FD8\u6CA1\u6709\u751F\u6210 Xmind");
      return;
    }
    const abs = absXmindPath();
    const url = `file:///${abs.replaceAll("\\", "/")}`;
    host.openUrl(url).catch(() => copyText(abs).then(() => toast("\u8DEF\u5F84\u5DF2\u590D\u5236\uFF0C\u7528 XMind \u6253\u5F00")));
  }
  function updateXmindViaAgent() {
    const prompt = [
      "\u5728 \u653F\u5E9C\u4E8B\u52A1/2026-11-\u653F\u7B56\u76D1\u6D4B\u5DE5\u4F5C\u53F0/extension \u4E0B\u6267\u884C npm run build:xmind\uFF0C\u4ECE data/qualifications.json \u91CD\u65B0\u751F\u6210 out/qualification-map.xmind\u3002",
      "\u811A\u672C\u6309 6 \u6761\u7EBF\u91CD\u5EFA\uFF1A\u4F18\u8D28\u4E2D\u5C0F\u4F01\u4E1A\u7EBF\u3001\u9AD8\u4F01\u7EBF\u3001\u79D1\u6280\u5C0F\u5DE8\u4EBA\u7EBF\u3001\u4F01\u4E1A\u6280\u672F\u4E2D\u5FC3\u7EBF\u3001\u77E5\u8BC6\u4EA7\u6743\u7EBF\u3001\u5F85\u6838\u5B9E\u4E0E\u4E13\u9879\u3002",
      "17 \u9879\u8D44\u8D28\u5FC5\u987B\u5168\u90E8\u4FDD\u7559\uFF0C\u6761\u4EF6\u8282\u70B9\u4E0E https \u4F9D\u636E href \u5168\u90E8\u6302\u4E0A\uFF0C\u6839\u6807\u9898\u56FA\u5B9A\u300C\u8D44\u8D28\u8DEF\u7EBF\u56FE \xB7 2026-11\u300D\u3002",
      "\u751F\u6210\u540E\u6838\u5BF9\u8282\u70B9\u6570 = 1 + 6 + 17 + \u6761\u4EF6\u603B\u6570\uFF0C\u5E76\u786E\u4FDD xmind validate \u4E3A 0 error\u3002",
      "\u53EA\u5199\u5BA2\u89C2\u6761\u4EF6\u4E0E\u9608\u503C\uFF0C\u4E0D\u5199\u5DEE\u8DDD\u3001\u5EFA\u8BAE\u3001\u8D1F\u8D23\u4EBA\u3001\u4E0B\u4E00\u6B65\u3002",
      "\u628A xmind.generated_at \u4E0E xmind.source_revision \u56DE\u5199\u5230 qualifications.json\u3002"
    ].join("\n");
    host.prompt({ text: prompt, send: true }).then(() => toast("\u5DF2\u4EA4\u7ED9 Agent \u91CD\u5EFA\u8DEF\u7EBF\u56FE")).catch((e) => toast(`\u53D1\u9001\u5931\u8D25\uFF1A${e?.message || e}`));
  }
  function entryButton(label, onClick, disabled = false) {
    if (state.preview) {
      const button = el("button", "btn small preview-off", label);
      button.type = "button";
      button.addEventListener("click", () => toast("\u9884\u89C8\u6A21\u5F0F\uFF1A\u4E0D\u5199\u76D8"));
      return button;
    }
    return actionButton(label, "btn small", onClick, disabled);
  }
  function xmindEntry() {
    const x = state.qualXmind;
    const generated = !!(x && x.generated_at);
    const bar = el("div", "qual-entry");
    bar.append(xmindIcon());
    const main = el("div", "qual-entry-main");
    main.append(el("div", "qual-entry-name", x?.title || "\u8D44\u8D28\u8DEF\u7EBF\u56FE"));
    const meta = generated ? `\u751F\u6210 ${x.generated_at.slice(5)} \xB7 \u57FA\u4E8E r${x.source_revision ?? "\u2014"} \xB7 \u5F53\u524D r${state.qualRevision || "\u2014"}` : "\u5C1A\u672A\u751F\u6210";
    main.append(el("div", "qual-entry-meta", meta));
    bar.append(main);
    const actions = el("div", "qual-entry-actions");
    actions.append(actionButton("\u5173\u7CFB\u56FE", "btn small", () => {
      state.qualMap = "all";
      render();
    }));
    if (state.preview) actions.append(el("span", "badge badge-muted", "\u9884\u89C8"));
    if (!generated) {
      actions.append(entryButton("\u751F\u6210", () => updateXmindViaAgent()));
      actions.append(entryButton("\u590D\u5236\u8DEF\u5F84", () => void copyText(absXmindPath()), true));
    } else {
      actions.append(entryButton("\u6253\u5F00", () => void openXmind()));
      actions.append(entryButton("\u590D\u5236\u8DEF\u5F84", () => void copyText(absXmindPath())));
      actions.append(entryButton("\u8BA9 Agent \u66F4\u65B0", () => updateXmindViaAgent()));
    }
    bar.append(actions);
    return bar;
  }
  function qualRow(q, bucket) {
    const row = el("div", "qual-row");
    const main = el("div", "qual-main");
    const name = el("button", "doc-title qual-name", q.name);
    name.type = "button";
    name.addEventListener("click", () => {
      state.qualScroll = els.main.scrollTop;
      state.qualId = q.id;
      render();
    });
    main.append(name);
    const condText = (q.conditions || []).map((c) => c.text).join("\uFF1B");
    main.append(el("span", "doc-summary qual-cond", condText || "\u6761\u4EF6\u672A\u53D6\u5230\u539F\u6587"));
    const when = bucket === "held" ? q.validity?.text || "\u2014" : q.earliest?.text || "\u2014";
    const meta = el("span", "qual-mobile-meta");
    meta.append(
      badge(q.status, qualTone(q.status)),
      el("span", "", `${q.level} \xB7 ${when}`)
    );
    main.append(meta);
    const badgeCell = el("span", "qual-badge");
    badgeCell.append(badge(q.status, qualTone(q.status)));
    const src = el("span", "qual-src");
    if (q.sources?.length) {
      const a = el("a", "", `\u4F9D\u636E ${q.sources.length}`);
      a.href = sourceHref(q.sources[0]);
      src.append(a);
    } else {
      src.textContent = "\u2014";
    }
    row.append(main, el("span", "doc-level", q.level), badgeCell, el("span", "doc-date", when), src);
    row.setAttribute("role", "listitem");
    row.setAttribute("aria-label", `${q.name}\uFF0C${q.level}\uFF0C${q.status}\uFF0C${when}`);
    return row;
  }
  function clearQualFilters() {
    state.qualLevel = "all";
    state.qualStatus = "\u5168\u90E8";
    state.search = "";
    els.search.value = "";
    syncSearchPlaceholder();
    renderFilters();
    renderMain();
  }
  function qualBlock(title, items, bucket) {
    const columns = bucket === "held" ? ["\u8D44\u8D28\u4E0E\u6761\u4EF6", "\u7EA7\u522B", "\u72B6\u6001", "\u6709\u6548\u671F\u81F3", "\u4F9D\u636E"] : ["\u8D44\u8D28\u4E0E\u6761\u4EF6", "\u7EA7\u522B", "\u72B6\u6001", "\u6700\u65E9\u53EF\u62A5", "\u4F9D\u636E"];
    const section = el("section", "section qual-block");
    const head = el("div", "qual-block-head");
    head.append(el("h2", "section-title", title), el("span", "qual-block-note", `${items.length} \u9879`));
    section.append(head);
    if (!items.length) {
      const empty = el("div", "empty");
      empty.append(
        el("div", "empty-title", bucket === "held" ? "\u8FD8\u6CA1\u6709\u5DF2\u8BA4\u5B9A\u8D44\u8D28" : "\u6CA1\u6709\u5339\u914D\u7684\u5F85\u7533\u62A5\u8D44\u8D28"),
        el("div", "empty-sub", bucket === "held" ? "\u8BA4\u5B9A\u540E\u957F\u671F\u6709\u6548\u3001\u4F5C\u4E3A\u5176\u4ED6\u7533\u62A5\u95E8\u69DB\u7684\u8D44\u8D28\u653E\u5728\u8FD9\u91CC\u3002" : "\u8C03\u6574\u7EA7\u522B\u3001\u72B6\u6001\uFF0C\u6216\u6E05\u7A7A\u641C\u7D22\u3002")
      );
      const button = el("button", "btn small", "\u6E05\u7A7A\u7B5B\u9009");
      button.type = "button";
      button.addEventListener("click", clearQualFilters);
      empty.append(button);
      section.append(empty);
      return section;
    }
    const list2 = el("div", "doc-list");
    list2.setAttribute("role", "list");
    const h2 = el("div", "doc-head qual-head");
    for (const label of columns) h2.append(el("span", "", label));
    list2.append(h2);
    for (const q of items) list2.append(qualRow(q, bucket));
    section.append(list2);
    return section;
  }
  function renderApply() {
    const wrap = el("div", "page");
    const head = el("div", "page-head");
    head.append(
      el("h1", "page-title", "\u8D44\u8D28\u7533\u62A5"),
      el("span", "page-note", `\u53EA\u5217\u6761\u4EF6\u539F\u6587\u4E0E\u4F9D\u636E \xB7 r${state.qualRevision || "\u2014"} \xB7 ${state.qualUpdatedAt || "\u2014"}`)
    );
    wrap.append(head, xmindEntry());
    if (state.qualError) {
      const notice = el("div", "notice");
      notice.append(el("span", "notice-text", state.qualError));
      notice.append(actionButton("\u91CD\u8BD5", "btn small", () => void loadData()));
      wrap.append(notice);
      return wrap;
    }
    const all = state.qualifications.filter(qualMatches);
    wrap.append(
      qualBlock("\u5DF2\u6709\u8D44\u8D28", sortQuals(all.filter((q) => q.bucket === "held"), "held"), "held"),
      qualBlock("\u5F85\u7533\u62A5\u8D44\u8D28", sortQuals(all.filter((q) => q.bucket === "target"), "target"), "target")
    );
    return wrap;
  }
  async function sendQual(q, send, prefix = "") {
    const parts = [
      `\u3010\u8D44\u8D28\u7533\u62A5\u3011${q.name}`,
      `id\uFF1A${q.id}`,
      `${q.level} \xB7 ${q.kind} \xB7 ${q.status} \xB7 ${q.earliest?.text || q.validity?.text || "\u2014"}`,
      `\u4F9D\u636E\uFF1A${(q.sources || []).map((s) => s.label).join("\uFF1B") || "\u2014"}`,
      `\u6761\u4EF6\uFF1A${(q.conditions || []).map((c) => c.text).join("\uFF1B") || "\u6761\u4EF6\u672A\u53D6\u5230\u539F\u6587"}`
    ];
    const text2 = prefix ? `${prefix}

${parts.join("\n")}` : parts.join("\n");
    try {
      await host.prompt({ text: text2, send });
      toast(send ? "\u5DF2\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD" : "\u5DF2\u653E\u5165\u8F93\u5165\u6846");
    } catch (error2) {
      toast(`\u53D1\u9001\u5931\u8D25\uFF1A${error2?.message || error2}`);
    }
  }
  function renderQualDetail(q) {
    const wrap = el("div", "detail-wrap");
    const detail = el("div", "detail");
    const back = el("button", "back-link", "\u2190 \u8FD4\u56DE");
    back.type = "button";
    back.addEventListener("click", () => {
      state.qualId = "";
      render();
      els.main.scrollTop = state.qualScroll;
    });
    detail.append(back, el("h1", "detail-title", q.name));
    const meta = el("div", "meta");
    meta.append(metaChip(q.level || "\u2014"));
    if (q.level_note) meta.append(metaChip(q.level_note));
    meta.append(metaChip(q.kind || "\u2014"));
    if (q.issuer) meta.append(metaChip(q.issuer));
    const primarySource = (q.sources || [])[0];
    if (primarySource?.doc_number) meta.append(metaChip(primarySource.doc_number, true));
    meta.append(badge(q.status, qualTone(q.status)));
    detail.append(meta);
    const links = el("div", "detail-links");
    for (const s of q.sources || []) {
      links.append(actionButton(s.label, "link-btn", () => void openUrl(sourceHref(s))));
    }
    links.append(actionButton("\u4F9D\u636E\u539F\u6587 \xB7 \u590D\u5236 id", "link-btn", () => void copyText(q.id)));
    detail.append(links);
    const condBlock = el("section", "note-block");
    const condHead = el("div", "note-head");
    condHead.append(el("h2", "note-title", "\u6761\u4EF6 / \u4F9D\u636E"));
    condHead.append(el("span", "note-sub", `${(q.conditions || []).length} \u6761 \xB7 \u6838\u5BF9 ${q.updated_at || "\u2014"}`));
    condBlock.append(condHead);
    if (!(q.conditions || []).length) {
      condBlock.append(el("div", "note-empty", "\u6761\u4EF6\u672A\u53D6\u5230\u539F\u6587\u3002"));
    } else {
      const list2 = el("ol", "qual-cond-list");
      (q.conditions || []).forEach((c, i) => {
        const item = el("li", "qual-cond-item");
        item.append(el("span", "qual-cond-idx", String(i + 1).padStart(2, "0")));
        const body = el("div", "qual-cond-body");
        body.append(el("div", "qual-cond-text", c.text));
        const cmeta = el("div", "qual-cond-meta");
        cmeta.append(el("span", "", c.tag || "\u5176\u4ED6"));
        const source = (q.sources || []).find((s) => s.id === c.source_id);
        if (source) {
          cmeta.append(el("span", "", "\xB7"));
          cmeta.append(el("a", "", source.doc_number || source.label));
          cmeta.lastChild.href = sourceHref(source);
        }
        body.append(cmeta);
        item.append(body);
        list2.append(item);
      });
      condBlock.append(list2);
    }
    detail.append(condBlock);
    const rows = [
      ["\u6700\u65E9\u53EF\u62A5", q.earliest?.text || "\u2014"],
      ["\u6709\u6548\u671F", q.validity?.text || "\u2014"],
      ["\u53D6\u5F97\u6279\u6B21", q.obtained?.text || "\u2014"],
      ["\u590D\u6838", q.review?.text || "\u2014"]
    ];
    detail.append(settingCard("\u7A97\u53E3 / \u6301\u6709\u4FE1\u606F", rows));
    if ((q.sources || []).length) {
      const srcSection = el("section", "section");
      const srcHead = el("div", "section-head");
      srcHead.append(el("h2", "section-title", "\u4F9D\u636E"), el("span", "section-note", `${q.sources.length} \u9879`));
      srcSection.append(srcHead);
      const list2 = el("ul", "qual-src-list");
      for (const s of q.sources) {
        const item = el("li", "qual-src-item");
        item.append(el("span", "qual-src-id", s.id || "\u2014"));
        const a = el("a", "", `${s.label}${s.doc_number ? ` \xB7 ${s.doc_number}` : ""} \u2197`);
        a.href = sourceHref(s);
        item.append(a);
        list2.append(item);
      }
      srcSection.append(list2);
      detail.append(srcSection);
    }
    wrap.append(detail);
    const bar = el("div", "action-bar");
    bar.append(
      actionButton("\u653E\u5165\u5BF9\u8BDD", "btn ghost", () => void sendQual(q, false)),
      actionButton("\u8BA9 Agent \u6838\u5BF9", "btn", () => void sendQual(q, true, "\u8BF7\u6838\u5BF9\u8FD9\u6761\u8D44\u8D28\u7684\u6761\u4EF6\u539F\u6587\u4E0E\u4F9D\u636E\u662F\u5426\u4ECD\u7136\u6709\u6548\uFF0C\u53EA\u6838\u5BF9\u3001\u4E0D\u5199\u5EFA\u8BAE\u3002")),
      actionButton("\u590D\u5236 id", "btn ghost", () => void copyText(q.id)),
      actionButton("\u6761\u4EF6\u56FE", "btn", () => {
        state.qualMap = q.id;
        render();
      })
    );
    wrap.append(bar);
    return wrap;
  }
  function renderMain() {
    els.main.replaceChildren();
    if (state.tab === "apply") {
      if (state.qualMap) {
        const focusId = state.qualMap === "all" ? "" : state.qualMap;
        const view = renderQualificationMap(state.qualifications, focusId, state.qualRevision);
        view.addEventListener("click", (event) => {
          const target = event.target.closest("[data-back],[data-open-item],[data-open-xmind],[data-copy-xmind],[data-open-html],[data-open-total]");
          if (!target) return;
          if (target.dataset.back) {
            state.qualMap = "";
            state.qualId = focusId;
            render();
            return;
          }
          if (target.dataset.openItem) {
            state.qualMap = "";
            state.qualId = target.dataset.openItem;
            render();
            return;
          }
          if (target.dataset.openXmind !== void 0) {
            void openXmind();
            return;
          }
          if (target.dataset.copyXmind !== void 0) {
            void copyText(absXmindPath());
            return;
          }
          if (target.dataset.openTotal !== void 0) {
            state.qualMap = "all";
            render();
            return;
          }
          if (target.dataset.openHtml !== void 0) {
            void openMapHtml(focusId);
          }
        });
        els.main.append(view);
        return;
      }
      if (state.qualId) {
        const q = state.qualifications.find((item) => item.id === state.qualId);
        if (q) {
          els.main.append(renderQualDetail(q));
          return;
        }
        state.qualId = "";
      }
      els.main.append(renderApply());
      return;
    }
    if (state.selectedId) {
      const doc = state.docs.find((item) => item.doc_id === state.selectedId);
      if (doc) {
        els.main.append(renderDetail(doc));
        return;
      }
      state.selectedId = "";
    }
    if (state.tab === "today") els.main.append(renderToday());
    else if (state.tab === "library") els.main.append(renderLibrary());
    else if (state.tab === "reports") els.main.append(renderReports());
    else els.main.append(renderSettings());
  }
  function metaChip(text2, mono = false) {
    return el("span", `meta-chip${mono ? " mono" : ""}`, text2);
  }
  function actionButton(label, className, onClick, disabled = false) {
    const button = el("button", `btn ${className}`, label);
    button.type = "button";
    button.disabled = disabled;
    button.addEventListener("click", onClick);
    return button;
  }
  function renderDetail(doc) {
    const wrap = el("div", "detail-wrap");
    const detail = el("div", "detail");
    const back = el("button", "back-link", "\u2190 \u8FD4\u56DE");
    back.type = "button";
    back.addEventListener("click", closeDoc);
    detail.append(back);
    detail.append(el("h1", "detail-title", doc.title));
    const meta = el("div", "meta");
    meta.append(
      metaChip(doc.level || "\u2014"),
      metaChip(doc.type || "\u2014"),
      metaChip(doc.publish_date || "\u2014", true)
    );
    if (doc.doc_number) meta.append(metaChip(doc.doc_number, true));
    meta.append(badge(docStatus(doc), statusTone2(docStatus(doc))));
    detail.append(meta);
    const links = el("div", "detail-links");
    if (doc.source_url) links.append(actionButton("\u539F\u6587\u7F51\u9875", "link-btn", () => void openUrl(doc.source_url)));
    if (doc.original_path) links.append(actionButton("\u672C\u5730\u539F\u4EF6", "link-btn", () => void openUrl(LOCAL_BASE + encodeURI(doc.original_path))));
    links.append(actionButton("\u590D\u5236 doc_id", "link-btn", () => void copyText(doc.doc_id)));
    detail.append(links);
    const note = el("section", "note-block");
    const noteHead = el("div", "note-head");
    noteHead.append(el("h2", "note-title", "\u6458\u8981 / \u5224\u65AD"));
    if (!state.editing) {
      const edit2 = el("button", "link-btn", "\u7F16\u8F91");
      edit2.type = "button";
      edit2.addEventListener("click", enterEdit);
      noteHead.append(edit2);
    }
    note.append(noteHead);
    if (state.editing) {
      const summaryLabel = el("label", "edit-label", "\u6458\u8981");
      const summary = el("textarea", "edit-area");
      summary.value = state.draft.summary;
      summary.rows = 4;
      summary.placeholder = "\u4E00\u53E5\u8BDD\u8BF4\u6E05\u695A\uFF1A\u53D1\u4E86\u4EC0\u4E48\u3001\u8DDF\u6211\u4EEC\u54EA\u6761\u4E1A\u52A1\u7EBF\u6709\u5173\u3002";
      summary.addEventListener("input", () => {
        state.draft.summary = summary.value;
      });
      const judgmentLabel = el("label", "edit-label", "\u5224\u65AD / \u4E0B\u4E00\u6B65");
      const judgment = el("textarea", "edit-area");
      judgment.value = state.draft.judgment;
      judgment.rows = 3;
      judgment.placeholder = "\u673A\u4F1A\u3001\u98CE\u9669\u3001\u52A8\u4F5C\u3001\u622A\u6B62\u65F6\u95F4\u3001\u8C01\u6765\u505A\u3002";
      judgment.addEventListener("input", () => {
        state.draft.judgment = judgment.value;
      });
      const status = selectControl("\u72B6\u6001", STATUSES.filter((item) => item !== "\u5168\u90E8"), state.draft.status, (value) => {
        state.draft.status = value;
      });
      note.append(summaryLabel, summary, judgmentLabel, judgment, status);
    } else {
      const summary = el("div", "prose");
      summary.innerHTML = md.render(docSummary(doc));
      note.append(summary);
      if (docJudgment(doc)) {
        note.append(el("h3", "note-sub", "\u5224\u65AD"));
        const judgment = el("div", "prose");
        judgment.innerHTML = md.render(docJudgment(doc));
        note.append(judgment);
      } else {
        note.append(el("div", "note-empty", "\u8FD8\u6CA1\u6709\u5224\u65AD\u3002\u70B9\u201C\u7F16\u8F91\u201D\u8865\u5145\u3002"));
      }
    }
    detail.append(note);
    const original = el("section", "original-block");
    const originalHead = el("div", "section-head");
    originalHead.append(el("h2", "section-title", doc.type === "\u62A5\u544A" ? "\u62A5\u544A\u6B63\u6587" : "\u539F\u6587"), el("span", "section-note", "\u53EA\u8BFB"));
    original.append(originalHead);
    if (state.contentLoading) {
      original.append(el("div", "loading", "\u6B63\u5728\u8BFB\u53D6\u6B63\u6587\u2026"));
    } else if (state.contentError) {
      const notice = el("div", "notice");
      notice.append(el("span", "notice-text", state.contentError));
      if (doc.original_path) {
        const open = actionButton("\u6253\u5F00\u672C\u5730\u539F\u4EF6", "btn small", () => void openUrl(LOCAL_BASE + encodeURI(doc.original_path)));
        notice.append(open);
      }
      original.append(notice);
    } else {
      const body = el("div", "prose doc-body");
      body.innerHTML = md.render(state.currentContent || "");
      original.append(body);
    }
    detail.append(original);
    wrap.append(detail);
    const bar = el("div", "action-bar");
    const edit = actionButton(state.editing ? "\u53D6\u6D88" : "\u7F16\u8F91", "btn", () => {
      if (state.editing) cancelEdit();
      else enterEdit();
    });
    const save = actionButton("\u4FDD\u5B58", "btn primary", () => void saveAnnotation(), !state.editing);
    const analyze = actionButton("\u8BA9 Agent \u5206\u6790", "btn", () => void sendDoc(doc, true, "\u8BF7\u4ECE\u653F\u5E9C\u4E8B\u52A1\u89D2\u5EA6\u5206\u6790\u8FD9\u6761\u653F\u7B56\uFF1A\u673A\u4F1A\u3001\u98CE\u9669\u3001\u4E0B\u4E00\u6B65\u52A8\u4F5C\u3002"));
    const compose = actionButton("\u653E\u5165\u5BF9\u8BDD", "btn ghost", () => void sendDoc(doc, false));
    const send = actionButton("\u53D1\u9001", "btn ghost", () => void sendDoc(doc, true));
    bar.append(edit, save, analyze, compose, send);
    wrap.append(bar);
    return wrap;
  }
  async function readProjectFile(path, previewPath) {
    try {
      const result = await host.readFile(path);
      return { content: result.content, viaHost: true };
    } catch (error2) {
      if (previewPath) {
        const response = await fetch(previewPath, { cache: "no-store" });
        if (response.ok) return { content: await response.text(), viaHost: false };
      }
      throw error2;
    }
  }
  async function loadJson(path, previewPath) {
    const result = await readProjectFile(path, previewPath);
    return { value: JSON.parse(result.content), viaHost: result.viaHost };
  }
  function openDoc(id) {
    state.selectedId = id;
    state.editing = false;
    state.currentContent = "";
    state.contentError = "";
    state.contentLoading = true;
    render();
    const doc = state.docs.find((item) => item.doc_id === id);
    if (doc) void loadDocContent(doc);
  }
  function closeDoc() {
    state.selectedId = "";
    state.editing = false;
    state.currentContent = "";
    state.contentError = "";
    state.contentLoading = false;
    render();
  }
  async function loadDocContent(doc) {
    if (state.contentCache.has(doc.doc_id)) {
      state.currentContent = state.contentCache.get(doc.doc_id);
      state.contentLoading = false;
      renderMain();
      return;
    }
    try {
      const result = await readProjectFile(`${LIB_ROOT}/${doc.path}`, `../../\u653F\u7B56\u5E93/${doc.path}`);
      state.contentCache.set(doc.doc_id, result.content);
      state.currentContent = result.content;
      state.contentError = "";
    } catch (error2) {
      state.currentContent = "";
      state.contentError = `\u6B63\u6587\u8BFB\u53D6\u5931\u8D25\uFF1A${error2?.message || error2}`;
    } finally {
      state.contentLoading = false;
      renderMain();
    }
  }
  function enterEdit() {
    const doc = state.docs.find((item) => item.doc_id === state.selectedId);
    if (!doc) return;
    const annotation = annotationFor(doc);
    state.draft = {
      summary: annotation.summary || doc.summary || "",
      judgment: annotation.judgment || "",
      status: annotation.status || doc.status || "\u5F85\u7814\u5224"
    };
    state.editing = true;
    renderMain();
  }
  function cancelEdit() {
    state.editing = false;
    renderMain();
  }
  function annotationMarkdown(doc, annotation) {
    return [
      "---",
      `doc_id: ${doc.doc_id}`,
      `title: ${doc.title}`,
      `status: ${annotation.status}`,
      `updated_at: ${annotation.updated_at}`,
      "---",
      "",
      `# ${doc.title}`,
      "",
      "## \u6458\u8981",
      "",
      annotation.summary || "",
      "",
      "## \u5224\u65AD / \u4E0B\u4E00\u6B65",
      "",
      annotation.judgment || "",
      "",
      `\u539F\u6587\uFF1A${doc.source_url || doc.path}`,
      ""
    ].join("\n");
  }
  async function saveAnnotation() {
    const doc = state.docs.find((item) => item.doc_id === state.selectedId);
    if (!doc || !state.editing) return;
    const updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    const annotation = {
      summary: state.draft.summary.trim(),
      judgment: state.draft.judgment.trim(),
      status: state.draft.status,
      updated_at: updatedAt
    };
    state.annotations[doc.doc_id] = annotation;
    if (state.preview) {
      state.editing = false;
      toast("\u9884\u89C8\u6A21\u5F0F\uFF1A\u5DF2\u66F4\u65B0\u672C\u5730\u89C6\u56FE\uFF08\u672A\u5199\u76D8\uFF09");
      renderMain();
      return;
    }
    try {
      const payload = { schema: 1, updated_at: today(), items: state.annotations };
      await host.writeFile(ANNOTATIONS_PATH, JSON.stringify(payload, null, 2));
      await host.writeFile(`${LIB_ROOT}/00_\u7D22\u5F15/_\u5DE5\u4F5C\u53F0/${doc.doc_id}.md`, annotationMarkdown(doc, annotation));
      state.editing = false;
      state.statusMessage = `\u5DF2\u4FDD\u5B58 ${doc.doc_id}`;
      toast("\u6458\u8981/\u5224\u65AD\u5DF2\u4FDD\u5B58\u5230\u653F\u7B56\u5E93");
      renderMain();
      renderStatus();
    } catch (error2) {
      toast(`\u4FDD\u5B58\u5931\u8D25\uFF1A${error2?.message || error2}`);
    }
  }
  async function sendDoc(doc, send, prefix = "") {
    const parts = [
      `\u3010\u653F\u7B56\u5E93\u3011${doc.title}`,
      `doc_id\uFF1A${doc.doc_id}`,
      `${doc.level} \xB7 ${doc.type} \xB7 ${doc.publish_date || ""} \xB7 ${doc.issuer || ""}`,
      `\u6458\u8981\uFF1A${docSummary(doc)}`
    ];
    if (docJudgment(doc)) parts.push(`\u5224\u65AD\uFF1A${docJudgment(doc)}`);
    if (doc.source_url) parts.push(`\u539F\u6587\uFF1A${doc.source_url}`);
    else if (doc.path) parts.push(`\u672C\u5730\uFF1A${LIB_ROOT}/${doc.path}`);
    const text2 = prefix ? `${prefix}

${parts.join("\n")}` : parts.join("\n");
    try {
      await host.prompt({ text: text2, send });
      toast(send ? "\u5DF2\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD" : "\u5DF2\u653E\u5165\u8F93\u5165\u6846");
    } catch (error2) {
      toast(`\u53D1\u9001\u5931\u8D25\uFF1A${error2?.message || error2}`);
    }
  }
  async function openUrl(url) {
    try {
      await host.openUrl(url);
    } catch (error2) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }
  async function copyText(text2) {
    try {
      await host.writeClipboard(text2);
      toast("\u5DF2\u590D\u5236");
    } catch (error2) {
      try {
        await navigator.clipboard.writeText(text2);
        toast("\u5DF2\u590D\u5236");
      } catch (copyError) {
        toast("\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9\u6587\u672C");
      }
    }
  }
  function renderStatus() {
    els.status.textContent = state.statusMessage;
    const policyCount = policyDocs().length;
    const reportCount = reportDocs().length;
    els.meta.textContent = `${policyCount} \u6761\u653F\u7B56 / \u8D44\u6599 \xB7 ${reportCount} \u4EFD\u62A5\u544A \xB7 \u8D44\u8D28 ${state.qualifications.length} \u9879 \xB7 ${state.generatedAt || "\u7D22\u5F15\u672A\u751F\u6210"}`;
    els.previewBadge.hidden = !state.preview;
    els.close.hidden = state.surface !== "dialog";
  }
  function render() {
    syncSearchPlaceholder();
    renderTabs();
    renderFilters();
    renderMain();
    renderStatus();
  }
  var toastTimer = 0;
  function toast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }
  async function loadData() {
    state.statusMessage = "\u6B63\u5728\u8BFB\u53D6\u653F\u7B56\u5E93\u2026";
    renderStatus();
    const [indexResult, annotationResult, notesResult, qualResult] = await Promise.allSettled([
      loadJson(INDEX_PATH, PREVIEW_INDEX),
      loadJson(ANNOTATIONS_PATH, PREVIEW_ANNOTATIONS),
      loadJson(NOTES_PATH, PREVIEW_NOTES),
      loadJson(QUAL_PATH, PREVIEW_QUAL)
    ]);
    let indexOk = false;
    let viaHost = false;
    if (indexResult.status === "fulfilled" && Array.isArray(indexResult.value?.value?.documents)) {
      state.docs = indexResult.value.value.documents;
      state.generatedAt = indexResult.value.value.generated_at || "";
      indexOk = true;
      viaHost = indexResult.value.viaHost;
    } else {
      state.docs = Array.isArray(__default.documents) ? __default.documents : [];
      state.generatedAt = __default.generated_at || "";
    }
    state.annotations = annotationResult.status === "fulfilled" && annotationResult.value?.value?.items ? annotationResult.value.value.items : {};
    state.notes = notesResult.status === "fulfilled" && Array.isArray(notesResult.value?.value?.notes) ? notesResult.value.value.notes : [];
    if (qualResult.status === "fulfilled" && qualResult.value?.value?.schema === "qualification-registry/v1") {
      const data = qualResult.value.value;
      state.qualifications = Array.isArray(data.items) ? data.items : [];
      state.qualRevision = data.revision || 0;
      state.qualUpdatedAt = data.updated_at || "";
      state.qualXmind = data.xmind || null;
      state.qualError = "";
    } else {
      state.qualifications = [];
      state.qualXmind = null;
      state.qualError = `\u8D44\u8D28\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF1A${qualResult.status === "rejected" ? qualResult.reason?.message || qualResult.reason : `schema \u4E0D\u5339\u914D\uFF08${qualResult.value?.value?.schema || "\u7F3A\u5931"}\uFF09`}`;
    }
    state.preview = !viaHost;
    state.loaded = true;
    state.statusMessage = indexOk ? `\u5DF2\u8BFB\u53D6 ${state.docs.length} \u6761` : `\u9884\u89C8\u6A21\u5F0F\uFF1A${indexResult.status === "rejected" ? indexResult.reason?.message || "\u672A\u8FDE\u63A5 OpenChamber" : "\u7D22\u5F15\u4E3A\u7A7A"}`;
    if (state.selectedId && !state.docs.some((doc) => doc.doc_id === state.selectedId)) {
      state.selectedId = "";
    }
    render();
  }
  els.search.addEventListener("input", () => {
    state.search = els.search.value;
    renderFilters();
    renderMain();
  });
  els.refresh.addEventListener("click", () => void loadData());
  els.close.addEventListener("click", () => {
    void host.close().catch(() => void 0);
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      if (state.tab === "apply") return;
      event.preventDefault();
      if (state.editing) void saveAnnotation();
      return;
    }
    if (event.key === "Escape") {
      if (document.activeElement === els.search) {
        state.search = "";
        els.search.value = "";
        renderFilters();
        renderMain();
        els.search.blur();
        return;
      }
      if (state.editing) {
        cancelEdit();
        return;
      }
      if (state.qualMap) {
        const focusId = state.qualMap === "all" ? "" : state.qualMap;
        state.qualMap = "";
        state.qualId = focusId;
        render();
        return;
      }
      if (state.qualId) {
        state.qualId = "";
        render();
        els.main.scrollTop = state.qualScroll;
        return;
      }
      if (state.selectedId) {
        closeDoc();
      }
      return;
    }
    const target = event.target;
    const typing = target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
    if (event.key === "/" && !typing) {
      event.preventDefault();
      els.search.focus();
    }
  });
  els.main.addEventListener("click", (event) => {
    const anchor = event.target.closest("a[href]");
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href) return;
    event.preventDefault();
    if (/^https?:/i.test(href) || href.startsWith(LOCAL_BASE)) {
      void openUrl(href);
    } else {
      toast(`\u94FE\u63A5\uFF1A${href}`);
    }
  });
  host.onReady((ctx) => {
    state.surface = ctx.surface || "panel";
    state.directory = ctx.directory || "";
    state.session = ctx.session || null;
    document.body.dataset.theme = ctx.theme?.mode === "dark" ? "dark" : "light";
    document.body.dataset.surface = state.surface;
    renderStatus();
    if (state.preview) void loadData();
  });
  host.onSession((session) => {
    state.session = session;
    renderStatus();
  });
  render();
  void loadData();
})();
/*! Bundled license information:

markdown-it/dist/markdown-it.mjs:
  (*! markdown-it 15.0.3 https://github.com/markdown-it/markdown-it @license MIT *)
*/

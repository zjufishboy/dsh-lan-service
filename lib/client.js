/* @zjufishboy/dsh-lan-service — Client half. Built from TypeScript sources in this repository. */
window.__ModuleLoader__.load({
  id: "@zjufishboy/dsh-lan-service",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  LanServiceIcon: () => LanServiceIcon,
  LanServiceSettings: () => LanServiceSettings,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var React2 = __toESM(require("react"), 1);

// src/client/locale.ts
var en = {
  nav: "LAN service",
  title: "LAN service",
  intro: "Forward this DeepSeek Harness instance to devices on your local network without changing the address DSH itself listens on. The LAN gateway relays HTTP, streaming responses, and WebSockets, and DSH still signs each browser in.",
  enableLabel: "Enable LAN access",
  enableHint: "When on, a QR code appears below. Anyone who can reach this address can sign in as the owner; the credential is reusable until DSH restarts and the LAN leg is plain HTTP. Use only on a trusted local network.",
  statusOn: "On",
  statusOff: "Off",
  statusStarting: "Starting\u2026",
  statusFailed: "Failed",
  loading: "Loading LAN service status\u2026",
  starting: "Starting LAN access\u2026",
  updating: "Saving\u2026",
  retry: "Try again",
  loadFailed: "Could not read the LAN service status.",
  saveFailed: "Could not save the LAN service setting.",
  notWritable: "This setting cannot be saved because the active profile is not editable.",
  addressLabel: "LAN address",
  addressHint: "Choose the network adapter that your phone can reach.",
  notPrivateSuffix: "non-private address",
  nonPrivateWarning: "This address is outside the usual private IPv4 ranges and may be reachable beyond your LAN. Use it only if you trust that network; prefer a 192.168.x, 10.x, or 172.16\u201331.x address.",
  scanTitle: "Scan to open on your phone",
  scanHint: "Connect the phone to the same local network, then scan with its camera or browser.",
  qrAlt: "QR code for the parameter-free LAN entry page",
  entryUrl: "Entry page (no query parameters)",
  openEntry: "Open entry page in this browser",
  afterScan: "The QR code contains only the parameter-free entry address. After scanning, tap the button on the confirmation page to sign in and enter DSH.",
  firewallHint: "The phone and this computer must be on the same LAN. If the page does not load, allow TCP port {port} through this computer\u2019s firewall.",
  securityNote: "Anyone who can scan this code and reach this address can sign in as the owner. The credential is not one-time, stays valid until DSH restarts, and the LAN leg is plain HTTP. Enable only on a trusted network, and turn it off when you are finished.",
  technicalDetails: "Technical details",
  remoteTitle: "FRP remote access",
  remoteIntro: "Expose this DSH instance through your frps server. Off by default; enabling it starts the local frpc process.",
  remoteEnableLabel: "Enable remote access (FRP)",
  remoteEnableHint: "Uses the saved server settings below and starts local frpc only when checked. After a DSH restart, a checked setting automatically reconnects.",
  remoteConnected: "Connected",
  remoteConnecting: "Connecting\u2026",
  remoteServerAddrLabel: "FRP server address",
  remoteServerPortLabel: "FRP control port",
  remotePublicUrlLabel: "Public HTTPS URL",
  remotePublicUrlHint: "For example https://dsh.example.com \u2014 no path or query.",
  remoteTokenLabel: "FRP auth token",
  remoteTokenPlaceholderNew: "Enter the frps auth token",
  remoteTokenPlaceholderKeep: "Saved \u2014 leave blank to keep it",
  remoteTokenHint: "Saved in a DSH credential record and never returned by the API.",
  clearToken: "Clear saved token",
  remoteFrpcPathLabel: "frpc executable path (optional)",
  remoteFrpcPathHint: "Leave empty to use $DSH_HOME/lan-service/frpc/frpc.exe.",
  saveRemote: "Save remote settings",
  remoteScanTitle: "Public entry \u2014 scan to open the sign-in page",
  remoteScanHint: "The QR opens the public /remote/ page only. It contains no token and never signs in automatically; the visitor must type a DSH token.",
  remoteQrAlt: "QR code for the public manual-token page",
  remoteEntryLabel: "Public entry page",
  remoteDirectNote: "Direct ?token= links are blocked on the public entry and redirected to /remote/; use the manual form instead. Blocked attempts are logged locally.",
  remoteLogsTitle: "Remote login log",
  remoteLogsHint: "Login and scan events from FRP access. Visible only on this computer or over the LAN.",
  remoteLogsHidden: "Remote login records can only be viewed on this computer or over the LAN.",
  logsRefresh: "Refresh log",
  logsClear: "Clear log",
  logsEmpty: "No remote access events recorded yet.",
  logsLoading: "Loading login records\u2026",
  logsError: "Could not load login records.",
  logEventPortalOpened: "Sign-in page opened",
  logEventLoginSuccess: "Token login succeeded",
  logEventLoginFailed: "Token login failed",
  logEventRateLimited: "Rate limited",
  logEventDirectLoginSuccess: "Direct token link succeeded",
  logEventDirectLoginFailed: "Direct token link failed",
  logEventDirectLoginBlocked: "Direct token link blocked",
  logColumnTime: "Time",
  logColumnSource: "Source IP",
  logColumnEvent: "Event",
  "remote-config-incomplete": "Remote access needs the FRP server address, FRP port, public HTTPS URL, and auth token.",
  "remote-public-url-invalid": "The public URL must be an https:// origin with no path or query.",
  "remote-token-missing": "No FRP auth token is saved. Enter it above and save.",
  "frpc-missing": "frpc was not found at the configured path. Install frpc 0.72.1 there or set the correct path.",
  "frpc-start-failed": "Could not start frpc. Check the executable path and settings.",
  "frpc-exited": "frpc stopped before connecting. Check the server address, port, auth token, and network.",
  "frpc-timeout": "frpc did not report a successful connection in time. It may still be retrying.",
  "no-lan-address": "No usable LAN IPv4 address was found. Connect this computer to Wi-Fi or Ethernet and try again.",
  "listen-failed": "Could not start the LAN listener on port {port}. The port may already be in use.",
  "unsupported-upstream-tls": "The DSH Web listener currently uses HTTPS. This LAN gateway only supports a plain-HTTP DSH listener.",
  "invalid-config": "The LAN service configuration in the profile patch is invalid. Check its port and address values.",
  internal: "The LAN listener stopped because of an unexpected error."
};
var zh = {
  nav: "\u5C40\u57DF\u7F51\u670D\u52A1",
  title: "\u5C40\u57DF\u7F51\u670D\u52A1",
  intro: "\u5728\u4E0D\u6539\u53D8 DSH \u81EA\u8EAB\u76D1\u542C\u5730\u5740\u7684\u524D\u63D0\u4E0B\uFF0C\u628A\u6B64 DSH Web \u670D\u52A1\u8F6C\u53D1\u5230\u5C40\u57DF\u7F51\u8BBE\u5907\u3002\u5C40\u57DF\u7F51\u7F51\u5173\u4F1A\u8F6C\u53D1 HTTP\u3001\u6D41\u5F0F\u54CD\u5E94\u548C WebSocket\uFF0C\u6D4F\u89C8\u5668\u767B\u5F55\u4ECD\u7531 DSH \u5B8C\u6210\u3002",
  enableLabel: "\u5F00\u542F\u5C40\u57DF\u7F51\u8BBF\u95EE",
  enableHint: "\u5F00\u542F\u540E\u4E0B\u65B9\u4F1A\u663E\u793A\u4E8C\u7EF4\u7801\u3002\u4EFB\u4F55\u80FD\u8BBF\u95EE\u8BE5\u5730\u5740\u7684\u4EBA\u90FD\u53EF\u4EE5\u7528\u6240\u6709\u8005\u8EAB\u4EFD\u767B\u5F55\uFF1B\u767B\u5F55\u51ED\u636E\u5728 DSH \u91CD\u542F\u524D\u53EF\u91CD\u590D\u4F7F\u7528\uFF0C\u4E14\u5C40\u57DF\u7F51\u94FE\u8DEF\u4E3A\u660E\u6587 HTTP\u3002\u8BF7\u4EC5\u5728\u53EF\u4FE1\u5C40\u57DF\u7F51\u4E2D\u4F7F\u7528\u3002",
  statusOn: "\u5DF2\u5F00\u542F",
  statusOff: "\u5DF2\u5173\u95ED",
  statusStarting: "\u6B63\u5728\u542F\u52A8\u2026",
  statusFailed: "\u542F\u52A8\u5931\u8D25",
  loading: "\u6B63\u5728\u8BFB\u53D6\u5C40\u57DF\u7F51\u670D\u52A1\u72B6\u6001\u2026",
  starting: "\u6B63\u5728\u542F\u52A8\u5C40\u57DF\u7F51\u8BBF\u95EE\u2026",
  updating: "\u6B63\u5728\u4FDD\u5B58\u2026",
  retry: "\u91CD\u8BD5",
  loadFailed: "\u65E0\u6CD5\u8BFB\u53D6\u5C40\u57DF\u7F51\u670D\u52A1\u72B6\u6001\u3002",
  saveFailed: "\u65E0\u6CD5\u4FDD\u5B58\u5C40\u57DF\u7F51\u670D\u52A1\u8BBE\u7F6E\u3002",
  notWritable: "\u5F53\u524D\u914D\u7F6E\u6587\u4EF6\u4E0D\u53EF\u7F16\u8F91\uFF0C\u56E0\u6B64\u65E0\u6CD5\u4FDD\u5B58\u6B64\u8BBE\u7F6E\u3002",
  addressLabel: "\u5C40\u57DF\u7F51\u5730\u5740",
  addressHint: "\u8BF7\u9009\u62E9\u624B\u673A\u80FD\u591F\u8BBF\u95EE\u7684\u7F51\u5361\u5730\u5740\u3002",
  notPrivateSuffix: "\u975E\u79C1\u7F51\u5730\u5740",
  nonPrivateWarning: "\u6B64\u5730\u5740\u4E0D\u5728\u5E38\u89C1\u79C1\u6709 IPv4 \u7F51\u6BB5\u5185\uFF0C\u53EF\u80FD\u8D85\u51FA\u5C40\u57DF\u7F51\u8303\u56F4\u3002\u8BF7\u4EC5\u5728\u786E\u8BA4\u8BE5\u7F51\u7EDC\u53EF\u4FE1\u65F6\u4F7F\u7528\uFF0C\u5EFA\u8BAE\u4F18\u5148\u9009\u62E9 192.168.x\u300110.x \u6216 172.16\u201331.x \u5730\u5740\u3002",
  scanTitle: "\u626B\u7801\u5728\u624B\u673A\u4E0A\u6253\u5F00",
  scanHint: "\u8BF7\u5C06\u624B\u673A\u8FDE\u63A5\u5230\u540C\u4E00\u5C40\u57DF\u7F51\uFF0C\u7136\u540E\u4F7F\u7528\u76F8\u673A\u6216\u6D4F\u89C8\u5668\u626B\u7801\u3002",
  qrAlt: "\u4E0D\u5E26\u53C2\u6570\u7684\u5C40\u57DF\u7F51\u4E2D\u95F4\u9875\u4E8C\u7EF4\u7801",
  entryUrl: "\u4E2D\u95F4\u9875\u5730\u5740\uFF08\u4E0D\u5E26\u94FE\u63A5\u53C2\u6570\uFF09",
  openEntry: "\u5728\u672C\u673A\u6D4F\u89C8\u5668\u4E2D\u6253\u5F00\u4E2D\u95F4\u9875",
  afterScan: "\u4E8C\u7EF4\u7801\u53EA\u5305\u542B\u4E0D\u5E26\u53C2\u6570\u7684\u5165\u53E3\u5730\u5740\u3002\u626B\u7801\u540E\u8FDB\u5165\u4E2D\u95F4\u9875\uFF0C\u70B9\u51FB\u6309\u94AE\u624D\u4F1A\u643A\u5E26\u767B\u5F55\u51ED\u636E\u5E76\u8FDB\u5165 DSH\u3002",
  firewallHint: "\u624B\u673A\u548C\u672C\u673A\u9700\u5904\u4E8E\u540C\u4E00\u5C40\u57DF\u7F51\u3002\u5982\u679C\u9875\u9762\u6253\u4E0D\u5F00\uFF0C\u8BF7\u5728\u9632\u706B\u5899\u4E2D\u653E\u884C TCP \u7AEF\u53E3 {port}\u3002",
  securityNote: "\u4EFB\u4F55\u80FD\u626B\u5230\u6B64\u7801\u5E76\u8BBF\u95EE\u8BE5\u5730\u5740\u7684\u4EBA\u90FD\u53EF\u4EE5\u7528\u6240\u6709\u8005\u8EAB\u4EFD\u767B\u5F55\u3002\u8BE5\u51ED\u636E\u4E0D\u662F\u4E00\u6B21\u6027\u7684\uFF0C\u5728 DSH \u91CD\u542F\u524D\u4E00\u76F4\u6709\u6548\uFF0C\u4E14\u5C40\u57DF\u7F51\u94FE\u8DEF\u4E3A\u660E\u6587 HTTP\u3002\u8BF7\u53EA\u5728\u53EF\u4FE1\u5C40\u57DF\u7F51\u4E2D\u5F00\u542F\uFF0C\u5E76\u5728\u4F7F\u7528\u5B8C\u6BD5\u540E\u5173\u95ED\u3002",
  technicalDetails: "\u6280\u672F\u7EC6\u8282",
  remoteTitle: "FRP \u8FDC\u7A0B\u8BBF\u95EE",
  remoteIntro: "\u901A\u8FC7\u4F60\u7684 frps \u670D\u52A1\u5668\u628A\u6B64 DSH \u5B9E\u4F8B\u5F00\u653E\u5230\u516C\u7F51\u3002\u9ED8\u8BA4\u5173\u95ED\uFF1B\u52FE\u9009\u540E\u624D\u4F1A\u542F\u52A8\u672C\u5730 frpc \u8FDB\u7A0B\u3002",
  remoteEnableLabel: "\u5F00\u542F\u8FDC\u7A0B\u8BBF\u95EE\uFF08FRP\uFF09",
  remoteEnableHint: "\u4F7F\u7528\u4E0B\u65B9\u5DF2\u4FDD\u5B58\u7684\u670D\u52A1\u5668\u914D\u7F6E\uFF0C\u4EC5\u5728\u52FE\u9009\u65F6\u542F\u52A8\u672C\u5730 frpc\u3002DSH \u91CD\u542F\u540E\u82E5\u4ECD\u4FDD\u6301\u52FE\u9009\u4F1A\u81EA\u52A8\u6062\u590D\u8FDE\u63A5\u3002",
  remoteConnected: "\u5DF2\u8FDE\u63A5",
  remoteConnecting: "\u8FDE\u63A5\u4E2D\u2026",
  remoteServerAddrLabel: "FRP \u670D\u52A1\u5668\u5730\u5740",
  remoteServerPortLabel: "FRP \u63A7\u5236\u7AEF\u53E3",
  remotePublicUrlLabel: "\u516C\u7F51 HTTPS URL",
  remotePublicUrlHint: "\u4F8B\u5982 https://dsh.example.com\uFF0C\u4E0D\u8981\u5E26\u8DEF\u5F84\u6216\u67E5\u8BE2\u53C2\u6570\u3002",
  remoteTokenLabel: "FRP \u8BA4\u8BC1 token",
  remoteTokenPlaceholderNew: "\u8F93\u5165 frps \u7684\u8BA4\u8BC1 token",
  remoteTokenPlaceholderKeep: "\u5DF2\u4FDD\u5B58\u2014\u2014\u7559\u7A7A\u8868\u793A\u4E0D\u4FEE\u6539",
  remoteTokenHint: "\u4FDD\u5B58\u5728 DSH \u51ED\u636E\u8BB0\u5F55\u4E2D\uFF0C\u72B6\u6001 API \u4E0D\u4F1A\u8FD4\u56DE\u5B83\u3002",
  clearToken: "\u6E05\u9664\u5DF2\u4FDD\u5B58 token",
  remoteFrpcPathLabel: "frpc \u53EF\u6267\u884C\u6587\u4EF6\u8DEF\u5F84\uFF08\u53EF\u9009\uFF09",
  remoteFrpcPathHint: "\u7559\u7A7A\u4F7F\u7528 $DSH_HOME/lan-service/frpc/frpc.exe\u3002",
  saveRemote: "\u4FDD\u5B58\u8FDC\u7A0B\u8BBE\u7F6E",
  remoteScanTitle: "\u516C\u7F51\u5165\u53E3\u2014\u2014\u626B\u7801\u6253\u5F00\u767B\u5F55\u9875",
  remoteScanHint: "\u4E8C\u7EF4\u7801\u53EA\u6253\u5F00\u516C\u7F51 /remote/ \u4E2D\u95F4\u9875\uFF1B\u9875\u9762\u4E0D\u542B token\uFF0C\u4E5F\u7EDD\u4E0D\u4F1A\u81EA\u52A8\u767B\u5F55\uFF0C\u8BBF\u95EE\u8005\u5FC5\u987B\u624B\u52A8\u586B\u5199 DSH \u4EE4\u724C\u3002",
  remoteQrAlt: "\u516C\u7F51\u624B\u52A8 token \u4E2D\u95F4\u9875\u4E8C\u7EF4\u7801",
  remoteEntryLabel: "\u516C\u7F51\u5165\u53E3\u5730\u5740",
  remoteDirectNote: "\u516C\u7F51\u5165\u53E3\u5DF2\u7981\u7528 ?token= \u76F4\u63A5\u767B\u5F55\u94FE\u63A5\uFF0C\u8BBF\u95EE\u65F6\u4F1A\u91CD\u5B9A\u5411\u5230 /remote/\uFF1B\u8BF7\u4F7F\u7528\u624B\u52A8\u8868\u5355\u3002\u88AB\u963B\u6B62\u7684\u5C1D\u8BD5\u4F1A\u5199\u5165\u672C\u5730\u65E5\u5FD7\u3002",
  remoteLogsTitle: "\u8FDC\u7A0B\u8BBF\u95EE\u767B\u5F55\u8BB0\u5F55",
  remoteLogsHint: "FRP \u8BBF\u95EE\u4EA7\u751F\u7684\u767B\u5F55\u4E0E\u6253\u5F00\u9875\u9762\u4E8B\u4EF6\u3002\u4EC5\u5728\u672C\u673A\u6216\u5C40\u57DF\u7F51\u53EF\u89C1\u3002",
  remoteLogsHidden: "\u8FDC\u7A0B\u8BBF\u95EE\u767B\u5F55\u8BB0\u5F55\u4EC5\u53EF\u5728\u672C\u673A\u6216\u5C40\u57DF\u7F51\u67E5\u770B\uFF0C\u516C\u7F51\u5165\u53E3\u4E0D\u663E\u793A\u4E5F\u4E0D\u5141\u8BB8\u8BFB\u53D6\u3002",
  logsRefresh: "\u5237\u65B0\u65E5\u5FD7",
  logsClear: "\u6E05\u7A7A\u65E5\u5FD7",
  logsEmpty: "\u8FD8\u6CA1\u6709\u8FDC\u7A0B\u8BBF\u95EE\u4E8B\u4EF6\u3002",
  logsLoading: "\u6B63\u5728\u8BFB\u53D6\u767B\u5F55\u8BB0\u5F55\u2026",
  logsError: "\u65E0\u6CD5\u8BFB\u53D6\u767B\u5F55\u8BB0\u5F55\u3002",
  logEventPortalOpened: "\u6253\u5F00\u4E2D\u95F4\u9875",
  logEventLoginSuccess: "\u4EE4\u724C\u767B\u5F55\u6210\u529F",
  logEventLoginFailed: "\u4EE4\u724C\u767B\u5F55\u5931\u8D25",
  logEventRateLimited: "\u5C1D\u8BD5\u8FC7\u4E8E\u9891\u7E41\uFF0C\u5DF2\u9650\u6D41",
  logEventDirectLoginSuccess: "\u76F4\u63A5 token \u94FE\u63A5\u767B\u5F55\u6210\u529F",
  logEventDirectLoginFailed: "\u76F4\u63A5 token \u94FE\u63A5\u767B\u5F55\u5931\u8D25",
  logEventDirectLoginBlocked: "\u76F4\u63A5 token \u94FE\u63A5\u5DF2\u88AB\u963B\u6B62",
  logColumnTime: "\u65F6\u95F4",
  logColumnSource: "\u6765\u6E90 IP",
  logColumnEvent: "\u4E8B\u4EF6",
  "remote-config-incomplete": "\u8FDC\u7A0B\u8BBF\u95EE\u9700\u8981\u586B\u5199 FRP \u670D\u52A1\u5668\u5730\u5740\u3001\u7AEF\u53E3\u3001\u516C\u7F51 HTTPS URL \u548C\u8BA4\u8BC1 token\u3002",
  "remote-public-url-invalid": "\u516C\u7F51 URL \u5FC5\u987B\u662F\u6709\u6548\u7684 https:// \u6E90\u5730\u5740\uFF0C\u4E14\u4E0D\u5E26\u8DEF\u5F84\u6216\u67E5\u8BE2\u53C2\u6570\u3002",
  "remote-token-missing": "\u5C1A\u672A\u4FDD\u5B58 FRP \u8BA4\u8BC1 token\uFF0C\u8BF7\u5728\u4E0A\u65B9\u586B\u5199\u5E76\u4FDD\u5B58\u3002",
  "frpc-missing": "\u5728\u914D\u7F6E\u7684\u8DEF\u5F84\u627E\u4E0D\u5230 frpc\u3002\u8BF7\u5B89\u88C5 frpc 0.72.1\uFF0C\u6216\u586B\u5199\u6B63\u786E\u8DEF\u5F84\u3002",
  "frpc-start-failed": "\u65E0\u6CD5\u542F\u52A8 frpc\uFF0C\u8BF7\u68C0\u67E5\u53EF\u6267\u884C\u6587\u4EF6\u8DEF\u5F84\u548C\u914D\u7F6E\u3002",
  "frpc-exited": "frpc \u5728\u8FDE\u63A5\u524D\u9000\u51FA\u4E86\uFF0C\u8BF7\u68C0\u67E5\u670D\u52A1\u5668\u5730\u5740\u3001\u7AEF\u53E3\u3001\u8BA4\u8BC1 token \u548C\u7F51\u7EDC\u3002",
  "frpc-timeout": "frpc \u672A\u5728\u9884\u671F\u65F6\u95F4\u5185\u62A5\u544A\u8FDE\u63A5\u6210\u529F\uFF0C\u5B83\u53EF\u80FD\u4ECD\u5728\u91CD\u8BD5\u3002",
  "no-lan-address": "\u672A\u627E\u5230\u53EF\u7528\u7684\u5C40\u57DF\u7F51 IPv4 \u5730\u5740\u3002\u8BF7\u5148\u5C06\u672C\u673A\u8FDE\u63A5\u5230 Wi-Fi \u6216\u4EE5\u592A\u7F51\u540E\u91CD\u8BD5\u3002",
  "listen-failed": "\u65E0\u6CD5\u5728\u7AEF\u53E3 {port} \u4E0A\u542F\u52A8\u5C40\u57DF\u7F51\u76D1\u542C\uFF0C\u8BE5\u7AEF\u53E3\u53EF\u80FD\u5DF2\u88AB\u5360\u7528\u3002",
  "unsupported-upstream-tls": "DSH Web \u5F53\u524D\u4F7F\u7528 HTTPS \u76D1\u542C\u3002\u6B64\u5C40\u57DF\u7F51\u7F51\u5173\u76EE\u524D\u4EC5\u652F\u6301\u660E\u6587 HTTP \u7684 DSH \u76D1\u542C\u3002",
  "invalid-config": "profile patch \u4E2D\u7684\u5C40\u57DF\u7F51\u670D\u52A1\u914D\u7F6E\u65E0\u6548\uFF0C\u8BF7\u68C0\u67E5 port \u4E0E address \u8BBE\u7F6E\u3002",
  internal: "\u5C40\u57DF\u7F51\u76D1\u542C\u56E0\u610F\u5916\u9519\u8BEF\u800C\u505C\u6B62\u3002"
};

// src/client/qr.tsx
var React = __toESM(require("react"), 1);

// node_modules/qrcode-generator/dist/qrcode.mjs
var qrcode = function(typeNumber, errorCorrectionLevel) {
  const PAD0 = 236;
  const PAD1 = 17;
  let _typeNumber = typeNumber;
  const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
  let _modules = null;
  let _moduleCount = 0;
  let _dataCache = null;
  const _dataList = [];
  const _this = {};
  const makeImpl = function(test, maskPattern) {
    _moduleCount = _typeNumber * 4 + 17;
    _modules = (function(moduleCount) {
      const modules = new Array(moduleCount);
      for (let row = 0; row < moduleCount; row += 1) {
        modules[row] = new Array(moduleCount);
        for (let col = 0; col < moduleCount; col += 1) {
          modules[row][col] = null;
        }
      }
      return modules;
    })(_moduleCount);
    setupPositionProbePattern(0, 0);
    setupPositionProbePattern(_moduleCount - 7, 0);
    setupPositionProbePattern(0, _moduleCount - 7);
    setupPositionAdjustPattern();
    setupTimingPattern();
    setupTypeInfo(test, maskPattern);
    if (_typeNumber >= 7) {
      setupTypeNumber(test);
    }
    if (_dataCache == null) {
      _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
    }
    mapData(_dataCache, maskPattern);
  };
  const setupPositionProbePattern = function(row, col) {
    for (let r = -1; r <= 7; r += 1) {
      if (row + r <= -1 || _moduleCount <= row + r) continue;
      for (let c = -1; c <= 7; c += 1) {
        if (col + c <= -1 || _moduleCount <= col + c) continue;
        if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
          _modules[row + r][col + c] = true;
        } else {
          _modules[row + r][col + c] = false;
        }
      }
    }
  };
  const getBestMaskPattern = function() {
    let minLostPoint = 0;
    let pattern = 0;
    for (let i = 0; i < 8; i += 1) {
      makeImpl(true, i);
      const lostPoint = QRUtil.getLostPoint(_this);
      if (i == 0 || minLostPoint > lostPoint) {
        minLostPoint = lostPoint;
        pattern = i;
      }
    }
    return pattern;
  };
  const setupTimingPattern = function() {
    for (let r = 8; r < _moduleCount - 8; r += 1) {
      if (_modules[r][6] != null) {
        continue;
      }
      _modules[r][6] = r % 2 == 0;
    }
    for (let c = 8; c < _moduleCount - 8; c += 1) {
      if (_modules[6][c] != null) {
        continue;
      }
      _modules[6][c] = c % 2 == 0;
    }
  };
  const setupPositionAdjustPattern = function() {
    const pos = QRUtil.getPatternPosition(_typeNumber);
    for (let i = 0; i < pos.length; i += 1) {
      for (let j = 0; j < pos.length; j += 1) {
        const row = pos[i];
        const col = pos[j];
        if (_modules[row][col] != null) {
          continue;
        }
        for (let r = -2; r <= 2; r += 1) {
          for (let c = -2; c <= 2; c += 1) {
            if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
              _modules[row + r][col + c] = true;
            } else {
              _modules[row + r][col + c] = false;
            }
          }
        }
      }
    }
  };
  const setupTypeNumber = function(test) {
    const bits = QRUtil.getBCHTypeNumber(_typeNumber);
    for (let i = 0; i < 18; i += 1) {
      const mod = !test && (bits >> i & 1) == 1;
      _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
    }
    for (let i = 0; i < 18; i += 1) {
      const mod = !test && (bits >> i & 1) == 1;
      _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
    }
  };
  const setupTypeInfo = function(test, maskPattern) {
    const data = _errorCorrectionLevel << 3 | maskPattern;
    const bits = QRUtil.getBCHTypeInfo(data);
    for (let i = 0; i < 15; i += 1) {
      const mod = !test && (bits >> i & 1) == 1;
      if (i < 6) {
        _modules[i][8] = mod;
      } else if (i < 8) {
        _modules[i + 1][8] = mod;
      } else {
        _modules[_moduleCount - 15 + i][8] = mod;
      }
    }
    for (let i = 0; i < 15; i += 1) {
      const mod = !test && (bits >> i & 1) == 1;
      if (i < 8) {
        _modules[8][_moduleCount - i - 1] = mod;
      } else if (i < 9) {
        _modules[8][15 - i - 1 + 1] = mod;
      } else {
        _modules[8][15 - i - 1] = mod;
      }
    }
    _modules[_moduleCount - 8][8] = !test;
  };
  const mapData = function(data, maskPattern) {
    let inc = -1;
    let row = _moduleCount - 1;
    let bitIndex = 7;
    let byteIndex = 0;
    const maskFunc = QRUtil.getMaskFunction(maskPattern);
    for (let col = _moduleCount - 1; col > 0; col -= 2) {
      if (col == 6) col -= 1;
      while (true) {
        for (let c = 0; c < 2; c += 1) {
          if (_modules[row][col - c] == null) {
            let dark = false;
            if (byteIndex < data.length) {
              dark = (data[byteIndex] >>> bitIndex & 1) == 1;
            }
            const mask = maskFunc(row, col - c);
            if (mask) {
              dark = !dark;
            }
            _modules[row][col - c] = dark;
            bitIndex -= 1;
            if (bitIndex == -1) {
              byteIndex += 1;
              bitIndex = 7;
            }
          }
        }
        row += inc;
        if (row < 0 || _moduleCount <= row) {
          row -= inc;
          inc = -inc;
          break;
        }
      }
    }
  };
  const createBytes = function(buffer, rsBlocks) {
    let offset = 0;
    let maxDcCount = 0;
    let maxEcCount = 0;
    const dcdata = new Array(rsBlocks.length);
    const ecdata = new Array(rsBlocks.length);
    for (let r = 0; r < rsBlocks.length; r += 1) {
      const dcCount = rsBlocks[r].dataCount;
      const ecCount = rsBlocks[r].totalCount - dcCount;
      maxDcCount = Math.max(maxDcCount, dcCount);
      maxEcCount = Math.max(maxEcCount, ecCount);
      dcdata[r] = new Array(dcCount);
      for (let i = 0; i < dcdata[r].length; i += 1) {
        dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
      }
      offset += dcCount;
      const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
      const rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
      const modPoly = rawPoly.mod(rsPoly);
      ecdata[r] = new Array(rsPoly.getLength() - 1);
      for (let i = 0; i < ecdata[r].length; i += 1) {
        const modIndex = i + modPoly.getLength() - ecdata[r].length;
        ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
      }
    }
    let totalCodeCount = 0;
    for (let i = 0; i < rsBlocks.length; i += 1) {
      totalCodeCount += rsBlocks[i].totalCount;
    }
    const data = new Array(totalCodeCount);
    let index = 0;
    for (let i = 0; i < maxDcCount; i += 1) {
      for (let r = 0; r < rsBlocks.length; r += 1) {
        if (i < dcdata[r].length) {
          data[index] = dcdata[r][i];
          index += 1;
        }
      }
    }
    for (let i = 0; i < maxEcCount; i += 1) {
      for (let r = 0; r < rsBlocks.length; r += 1) {
        if (i < ecdata[r].length) {
          data[index] = ecdata[r][i];
          index += 1;
        }
      }
    }
    return data;
  };
  const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
    const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
    const buffer = qrBitBuffer();
    for (let i = 0; i < dataList.length; i += 1) {
      const data = dataList[i];
      buffer.put(data.getMode(), 4);
      buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
      data.write(buffer);
    }
    let totalDataCount = 0;
    for (let i = 0; i < rsBlocks.length; i += 1) {
      totalDataCount += rsBlocks[i].dataCount;
    }
    if (buffer.getLengthInBits() > totalDataCount * 8) {
      throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
    }
    if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
      buffer.put(0, 4);
    }
    while (buffer.getLengthInBits() % 8 != 0) {
      buffer.putBit(false);
    }
    while (true) {
      if (buffer.getLengthInBits() >= totalDataCount * 8) {
        break;
      }
      buffer.put(PAD0, 8);
      if (buffer.getLengthInBits() >= totalDataCount * 8) {
        break;
      }
      buffer.put(PAD1, 8);
    }
    return createBytes(buffer, rsBlocks);
  };
  _this.addData = function(data, mode) {
    mode = mode || "Byte";
    let newData = null;
    switch (mode) {
      case "Numeric":
        newData = qrNumber(data);
        break;
      case "Alphanumeric":
        newData = qrAlphaNum(data);
        break;
      case "Byte":
        newData = qr8BitByte(data);
        break;
      case "Kanji":
        newData = qrKanji(data);
        break;
      default:
        throw "mode:" + mode;
    }
    _dataList.push(newData);
    _dataCache = null;
  };
  _this.isDark = function(row, col) {
    if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
      throw row + "," + col;
    }
    return _modules[row][col];
  };
  _this.getModuleCount = function() {
    return _moduleCount;
  };
  _this.make = function() {
    if (_typeNumber < 1) {
      let typeNumber2 = 1;
      for (; typeNumber2 < 40; typeNumber2++) {
        const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
        const buffer = qrBitBuffer();
        for (let i = 0; i < _dataList.length; i++) {
          const data = _dataList[i];
          buffer.put(data.getMode(), 4);
          buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
          data.write(buffer);
        }
        let totalDataCount = 0;
        for (let i = 0; i < rsBlocks.length; i++) {
          totalDataCount += rsBlocks[i].dataCount;
        }
        if (buffer.getLengthInBits() <= totalDataCount * 8) {
          break;
        }
      }
      _typeNumber = typeNumber2;
    }
    makeImpl(false, getBestMaskPattern());
  };
  _this.createTableTag = function(cellSize, margin) {
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    let qrHtml = "";
    qrHtml += '<table style="';
    qrHtml += " border-width: 0px; border-style: none;";
    qrHtml += " border-collapse: collapse;";
    qrHtml += " padding: 0px; margin: " + margin + "px;";
    qrHtml += '">';
    qrHtml += "<tbody>";
    for (let r = 0; r < _this.getModuleCount(); r += 1) {
      qrHtml += "<tr>";
      for (let c = 0; c < _this.getModuleCount(); c += 1) {
        qrHtml += '<td style="';
        qrHtml += " border-width: 0px; border-style: none;";
        qrHtml += " border-collapse: collapse;";
        qrHtml += " padding: 0px; margin: 0px;";
        qrHtml += " width: " + cellSize + "px;";
        qrHtml += " height: " + cellSize + "px;";
        qrHtml += " background-color: ";
        qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
        qrHtml += ";";
        qrHtml += '"/>';
      }
      qrHtml += "</tr>";
    }
    qrHtml += "</tbody>";
    qrHtml += "</table>";
    return qrHtml;
  };
  _this.createSvgTag = function(cellSize, margin, alt, title) {
    let opts = {};
    if (typeof arguments[0] == "object") {
      opts = arguments[0];
      cellSize = opts.cellSize;
      margin = opts.margin;
      alt = opts.alt;
      title = opts.title;
    }
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    alt = typeof alt === "string" ? { text: alt } : alt || {};
    alt.text = alt.text || null;
    alt.id = alt.text ? alt.id || "qrcode-description" : null;
    title = typeof title === "string" ? { text: title } : title || {};
    title.text = title.text || null;
    title.id = title.text ? title.id || "qrcode-title" : null;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    let c, mc, r, mr, qrSvg = "", rect;
    rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
    qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
    qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
    qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
    qrSvg += ' preserveAspectRatio="xMinYMin meet"';
    qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
    qrSvg += ">";
    qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
    qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
    qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
    qrSvg += '<path d="';
    for (r = 0; r < _this.getModuleCount(); r += 1) {
      mr = r * cellSize + margin;
      for (c = 0; c < _this.getModuleCount(); c += 1) {
        if (_this.isDark(r, c)) {
          mc = c * cellSize + margin;
          qrSvg += "M" + mc + "," + mr + rect;
        }
      }
    }
    qrSvg += '" stroke="transparent" fill="black"/>';
    qrSvg += "</svg>";
    return qrSvg;
  };
  _this.createDataURL = function(cellSize, margin) {
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    const min = margin;
    const max = size - margin;
    return createDataURL(size, size, function(x, y) {
      if (min <= x && x < max && min <= y && y < max) {
        const c = Math.floor((x - min) / cellSize);
        const r = Math.floor((y - min) / cellSize);
        return _this.isDark(r, c) ? 0 : 1;
      } else {
        return 1;
      }
    });
  };
  _this.createImgTag = function(cellSize, margin, alt) {
    cellSize = cellSize || 2;
    margin = typeof margin == "undefined" ? cellSize * 4 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    let img = "";
    img += "<img";
    img += ' src="';
    img += _this.createDataURL(cellSize, margin);
    img += '"';
    img += ' width="';
    img += size;
    img += '"';
    img += ' height="';
    img += size;
    img += '"';
    if (alt) {
      img += ' alt="';
      img += escapeXml(alt);
      img += '"';
    }
    img += "/>";
    return img;
  };
  const escapeXml = function(s) {
    let escaped = "";
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charAt(i);
      switch (c) {
        case "<":
          escaped += "&lt;";
          break;
        case ">":
          escaped += "&gt;";
          break;
        case "&":
          escaped += "&amp;";
          break;
        case '"':
          escaped += "&quot;";
          break;
        default:
          escaped += c;
          break;
      }
    }
    return escaped;
  };
  const _createHalfASCII = function(margin) {
    const cellSize = 1;
    margin = typeof margin == "undefined" ? cellSize * 2 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    const min = margin;
    const max = size - margin;
    let y, x, r1, r2, p;
    const blocks = {
      "\u2588\u2588": "\u2588",
      "\u2588 ": "\u2580",
      " \u2588": "\u2584",
      "  ": " "
    };
    const blocksLastLineNoMargin = {
      "\u2588\u2588": "\u2580",
      "\u2588 ": "\u2580",
      " \u2588": " ",
      "  ": " "
    };
    let ascii = "";
    for (y = 0; y < size; y += 2) {
      r1 = Math.floor((y - min) / cellSize);
      r2 = Math.floor((y + 1 - min) / cellSize);
      for (x = 0; x < size; x += 1) {
        p = "\u2588";
        if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
          p = " ";
        }
        if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
          p += " ";
        } else {
          p += "\u2588";
        }
        ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
      }
      ascii += "\n";
    }
    if (size % 2 && margin > 0) {
      return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("\u2580");
    }
    return ascii.substring(0, ascii.length - 1);
  };
  _this.createASCII = function(cellSize, margin) {
    cellSize = cellSize || 1;
    if (cellSize < 2) {
      return _createHalfASCII(margin);
    }
    cellSize -= 1;
    margin = typeof margin == "undefined" ? cellSize * 2 : margin;
    const size = _this.getModuleCount() * cellSize + margin * 2;
    const min = margin;
    const max = size - margin;
    let y, x, r, p;
    const white = Array(cellSize + 1).join("\u2588\u2588");
    const black = Array(cellSize + 1).join("  ");
    let ascii = "";
    let line = "";
    for (y = 0; y < size; y += 1) {
      r = Math.floor((y - min) / cellSize);
      line = "";
      for (x = 0; x < size; x += 1) {
        p = 1;
        if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
          p = 0;
        }
        line += p ? white : black;
      }
      for (r = 0; r < cellSize; r += 1) {
        ascii += line + "\n";
      }
    }
    return ascii.substring(0, ascii.length - 1);
  };
  _this.renderTo2dContext = function(context, cellSize) {
    cellSize = cellSize || 2;
    const length = _this.getModuleCount();
    for (let row = 0; row < length; row++) {
      for (let col = 0; col < length; col++) {
        context.fillStyle = _this.isDark(row, col) ? "black" : "white";
        context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
      }
    }
  };
  return _this;
};
qrcode.stringToBytes = function(s) {
  const bytes = [];
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i);
    bytes.push(c & 255);
  }
  return bytes;
};
qrcode.createStringToBytes = function(unicodeData, numChars) {
  const unicodeMap = (function() {
    const bin = base64DecodeInputStream(unicodeData);
    const read = function() {
      const b = bin.read();
      if (b == -1) throw "eof";
      return b;
    };
    let count = 0;
    const unicodeMap2 = {};
    while (true) {
      const b0 = bin.read();
      if (b0 == -1) break;
      const b1 = read();
      const b2 = read();
      const b3 = read();
      const k = String.fromCharCode(b0 << 8 | b1);
      const v = b2 << 8 | b3;
      unicodeMap2[k] = v;
      count += 1;
    }
    if (count != numChars) {
      throw count + " != " + numChars;
    }
    return unicodeMap2;
  })();
  const unknownChar = "?".charCodeAt(0);
  return function(s) {
    const bytes = [];
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charCodeAt(i);
      if (c < 128) {
        bytes.push(c);
      } else {
        const b = unicodeMap[s.charAt(i)];
        if (typeof b == "number") {
          if ((b & 255) == b) {
            bytes.push(b);
          } else {
            bytes.push(b >>> 8);
            bytes.push(b & 255);
          }
        } else {
          bytes.push(unknownChar);
        }
      }
    }
    return bytes;
  };
};
var QRMode = {
  MODE_NUMBER: 1 << 0,
  MODE_ALPHA_NUM: 1 << 1,
  MODE_8BIT_BYTE: 1 << 2,
  MODE_KANJI: 1 << 3
};
var QRErrorCorrectionLevel = {
  L: 1,
  M: 0,
  Q: 3,
  H: 2
};
var QRMaskPattern = {
  PATTERN000: 0,
  PATTERN001: 1,
  PATTERN010: 2,
  PATTERN011: 3,
  PATTERN100: 4,
  PATTERN101: 5,
  PATTERN110: 6,
  PATTERN111: 7
};
var QRUtil = (function() {
  const PATTERN_POSITION_TABLE = [
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
    [6, 34, 62],
    [6, 26, 46, 66],
    [6, 26, 48, 70],
    [6, 26, 50, 74],
    [6, 30, 54, 78],
    [6, 30, 56, 82],
    [6, 30, 58, 86],
    [6, 34, 62, 90],
    [6, 28, 50, 72, 94],
    [6, 26, 50, 74, 98],
    [6, 30, 54, 78, 102],
    [6, 28, 54, 80, 106],
    [6, 32, 58, 84, 110],
    [6, 30, 58, 86, 114],
    [6, 34, 62, 90, 118],
    [6, 26, 50, 74, 98, 122],
    [6, 30, 54, 78, 102, 126],
    [6, 26, 52, 78, 104, 130],
    [6, 30, 56, 82, 108, 134],
    [6, 34, 60, 86, 112, 138],
    [6, 30, 58, 86, 114, 142],
    [6, 34, 62, 90, 118, 146],
    [6, 30, 54, 78, 102, 126, 150],
    [6, 24, 50, 76, 102, 128, 154],
    [6, 28, 54, 80, 106, 132, 158],
    [6, 32, 58, 84, 110, 136, 162],
    [6, 26, 54, 82, 110, 138, 166],
    [6, 30, 58, 86, 114, 142, 170]
  ];
  const G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
  const G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
  const G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
  const _this = {};
  const getBCHDigit = function(data) {
    let digit = 0;
    while (data != 0) {
      digit += 1;
      data >>>= 1;
    }
    return digit;
  };
  _this.getBCHTypeInfo = function(data) {
    let d = data << 10;
    while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
      d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
    }
    return (data << 10 | d) ^ G15_MASK;
  };
  _this.getBCHTypeNumber = function(data) {
    let d = data << 12;
    while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
      d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
    }
    return data << 12 | d;
  };
  _this.getPatternPosition = function(typeNumber) {
    return PATTERN_POSITION_TABLE[typeNumber - 1];
  };
  _this.getMaskFunction = function(maskPattern) {
    switch (maskPattern) {
      case QRMaskPattern.PATTERN000:
        return function(i, j) {
          return (i + j) % 2 == 0;
        };
      case QRMaskPattern.PATTERN001:
        return function(i, j) {
          return i % 2 == 0;
        };
      case QRMaskPattern.PATTERN010:
        return function(i, j) {
          return j % 3 == 0;
        };
      case QRMaskPattern.PATTERN011:
        return function(i, j) {
          return (i + j) % 3 == 0;
        };
      case QRMaskPattern.PATTERN100:
        return function(i, j) {
          return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
        };
      case QRMaskPattern.PATTERN101:
        return function(i, j) {
          return i * j % 2 + i * j % 3 == 0;
        };
      case QRMaskPattern.PATTERN110:
        return function(i, j) {
          return (i * j % 2 + i * j % 3) % 2 == 0;
        };
      case QRMaskPattern.PATTERN111:
        return function(i, j) {
          return (i * j % 3 + (i + j) % 2) % 2 == 0;
        };
      default:
        throw "bad maskPattern:" + maskPattern;
    }
  };
  _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
    let a = qrPolynomial([1], 0);
    for (let i = 0; i < errorCorrectLength; i += 1) {
      a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
    }
    return a;
  };
  _this.getLengthInBits = function(mode, type) {
    if (1 <= type && type < 10) {
      switch (mode) {
        case QRMode.MODE_NUMBER:
          return 10;
        case QRMode.MODE_ALPHA_NUM:
          return 9;
        case QRMode.MODE_8BIT_BYTE:
          return 8;
        case QRMode.MODE_KANJI:
          return 8;
        default:
          throw "mode:" + mode;
      }
    } else if (type < 27) {
      switch (mode) {
        case QRMode.MODE_NUMBER:
          return 12;
        case QRMode.MODE_ALPHA_NUM:
          return 11;
        case QRMode.MODE_8BIT_BYTE:
          return 16;
        case QRMode.MODE_KANJI:
          return 10;
        default:
          throw "mode:" + mode;
      }
    } else if (type < 41) {
      switch (mode) {
        case QRMode.MODE_NUMBER:
          return 14;
        case QRMode.MODE_ALPHA_NUM:
          return 13;
        case QRMode.MODE_8BIT_BYTE:
          return 16;
        case QRMode.MODE_KANJI:
          return 12;
        default:
          throw "mode:" + mode;
      }
    } else {
      throw "type:" + type;
    }
  };
  _this.getLostPoint = function(qrcode2) {
    const moduleCount = qrcode2.getModuleCount();
    let lostPoint = 0;
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount; col += 1) {
        let sameCount = 0;
        const dark = qrcode2.isDark(row, col);
        for (let r = -1; r <= 1; r += 1) {
          if (row + r < 0 || moduleCount <= row + r) {
            continue;
          }
          for (let c = -1; c <= 1; c += 1) {
            if (col + c < 0 || moduleCount <= col + c) {
              continue;
            }
            if (r == 0 && c == 0) {
              continue;
            }
            if (dark == qrcode2.isDark(row + r, col + c)) {
              sameCount += 1;
            }
          }
        }
        if (sameCount > 5) {
          lostPoint += 3 + sameCount - 5;
        }
      }
    }
    ;
    for (let row = 0; row < moduleCount - 1; row += 1) {
      for (let col = 0; col < moduleCount - 1; col += 1) {
        let count = 0;
        if (qrcode2.isDark(row, col)) count += 1;
        if (qrcode2.isDark(row + 1, col)) count += 1;
        if (qrcode2.isDark(row, col + 1)) count += 1;
        if (qrcode2.isDark(row + 1, col + 1)) count += 1;
        if (count == 0 || count == 4) {
          lostPoint += 3;
        }
      }
    }
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount - 6; col += 1) {
        if (qrcode2.isDark(row, col) && !qrcode2.isDark(row, col + 1) && qrcode2.isDark(row, col + 2) && qrcode2.isDark(row, col + 3) && qrcode2.isDark(row, col + 4) && !qrcode2.isDark(row, col + 5) && qrcode2.isDark(row, col + 6)) {
          lostPoint += 40;
        }
      }
    }
    for (let col = 0; col < moduleCount; col += 1) {
      for (let row = 0; row < moduleCount - 6; row += 1) {
        if (qrcode2.isDark(row, col) && !qrcode2.isDark(row + 1, col) && qrcode2.isDark(row + 2, col) && qrcode2.isDark(row + 3, col) && qrcode2.isDark(row + 4, col) && !qrcode2.isDark(row + 5, col) && qrcode2.isDark(row + 6, col)) {
          lostPoint += 40;
        }
      }
    }
    let darkCount = 0;
    for (let col = 0; col < moduleCount; col += 1) {
      for (let row = 0; row < moduleCount; row += 1) {
        if (qrcode2.isDark(row, col)) {
          darkCount += 1;
        }
      }
    }
    const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
    lostPoint += ratio * 10;
    return lostPoint;
  };
  return _this;
})();
var QRMath = (function() {
  const EXP_TABLE = new Array(256);
  const LOG_TABLE = new Array(256);
  for (let i = 0; i < 8; i += 1) {
    EXP_TABLE[i] = 1 << i;
  }
  for (let i = 8; i < 256; i += 1) {
    EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
  }
  for (let i = 0; i < 255; i += 1) {
    LOG_TABLE[EXP_TABLE[i]] = i;
  }
  const _this = {};
  _this.glog = function(n) {
    if (n < 1) {
      throw "glog(" + n + ")";
    }
    return LOG_TABLE[n];
  };
  _this.gexp = function(n) {
    while (n < 0) {
      n += 255;
    }
    while (n >= 256) {
      n -= 255;
    }
    return EXP_TABLE[n];
  };
  return _this;
})();
var qrPolynomial = function(num, shift) {
  if (typeof num.length == "undefined") {
    throw num.length + "/" + shift;
  }
  const _num = (function() {
    let offset = 0;
    while (offset < num.length && num[offset] == 0) {
      offset += 1;
    }
    const _num2 = new Array(num.length - offset + shift);
    for (let i = 0; i < num.length - offset; i += 1) {
      _num2[i] = num[i + offset];
    }
    return _num2;
  })();
  const _this = {};
  _this.getAt = function(index) {
    return _num[index];
  };
  _this.getLength = function() {
    return _num.length;
  };
  _this.multiply = function(e) {
    const num2 = new Array(_this.getLength() + e.getLength() - 1);
    for (let i = 0; i < _this.getLength(); i += 1) {
      for (let j = 0; j < e.getLength(); j += 1) {
        num2[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
      }
    }
    return qrPolynomial(num2, 0);
  };
  _this.mod = function(e) {
    if (_this.getLength() - e.getLength() < 0) {
      return _this;
    }
    const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
    const num2 = new Array(_this.getLength());
    for (let i = 0; i < _this.getLength(); i += 1) {
      num2[i] = _this.getAt(i);
    }
    for (let i = 0; i < e.getLength(); i += 1) {
      num2[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
    }
    return qrPolynomial(num2, 0).mod(e);
  };
  return _this;
};
var QRRSBlock = (function() {
  const RS_BLOCK_TABLE = [
    // L
    // M
    // Q
    // H
    // 1
    [1, 26, 19],
    [1, 26, 16],
    [1, 26, 13],
    [1, 26, 9],
    // 2
    [1, 44, 34],
    [1, 44, 28],
    [1, 44, 22],
    [1, 44, 16],
    // 3
    [1, 70, 55],
    [1, 70, 44],
    [2, 35, 17],
    [2, 35, 13],
    // 4
    [1, 100, 80],
    [2, 50, 32],
    [2, 50, 24],
    [4, 25, 9],
    // 5
    [1, 134, 108],
    [2, 67, 43],
    [2, 33, 15, 2, 34, 16],
    [2, 33, 11, 2, 34, 12],
    // 6
    [2, 86, 68],
    [4, 43, 27],
    [4, 43, 19],
    [4, 43, 15],
    // 7
    [2, 98, 78],
    [4, 49, 31],
    [2, 32, 14, 4, 33, 15],
    [4, 39, 13, 1, 40, 14],
    // 8
    [2, 121, 97],
    [2, 60, 38, 2, 61, 39],
    [4, 40, 18, 2, 41, 19],
    [4, 40, 14, 2, 41, 15],
    // 9
    [2, 146, 116],
    [3, 58, 36, 2, 59, 37],
    [4, 36, 16, 4, 37, 17],
    [4, 36, 12, 4, 37, 13],
    // 10
    [2, 86, 68, 2, 87, 69],
    [4, 69, 43, 1, 70, 44],
    [6, 43, 19, 2, 44, 20],
    [6, 43, 15, 2, 44, 16],
    // 11
    [4, 101, 81],
    [1, 80, 50, 4, 81, 51],
    [4, 50, 22, 4, 51, 23],
    [3, 36, 12, 8, 37, 13],
    // 12
    [2, 116, 92, 2, 117, 93],
    [6, 58, 36, 2, 59, 37],
    [4, 46, 20, 6, 47, 21],
    [7, 42, 14, 4, 43, 15],
    // 13
    [4, 133, 107],
    [8, 59, 37, 1, 60, 38],
    [8, 44, 20, 4, 45, 21],
    [12, 33, 11, 4, 34, 12],
    // 14
    [3, 145, 115, 1, 146, 116],
    [4, 64, 40, 5, 65, 41],
    [11, 36, 16, 5, 37, 17],
    [11, 36, 12, 5, 37, 13],
    // 15
    [5, 109, 87, 1, 110, 88],
    [5, 65, 41, 5, 66, 42],
    [5, 54, 24, 7, 55, 25],
    [11, 36, 12, 7, 37, 13],
    // 16
    [5, 122, 98, 1, 123, 99],
    [7, 73, 45, 3, 74, 46],
    [15, 43, 19, 2, 44, 20],
    [3, 45, 15, 13, 46, 16],
    // 17
    [1, 135, 107, 5, 136, 108],
    [10, 74, 46, 1, 75, 47],
    [1, 50, 22, 15, 51, 23],
    [2, 42, 14, 17, 43, 15],
    // 18
    [5, 150, 120, 1, 151, 121],
    [9, 69, 43, 4, 70, 44],
    [17, 50, 22, 1, 51, 23],
    [2, 42, 14, 19, 43, 15],
    // 19
    [3, 141, 113, 4, 142, 114],
    [3, 70, 44, 11, 71, 45],
    [17, 47, 21, 4, 48, 22],
    [9, 39, 13, 16, 40, 14],
    // 20
    [3, 135, 107, 5, 136, 108],
    [3, 67, 41, 13, 68, 42],
    [15, 54, 24, 5, 55, 25],
    [15, 43, 15, 10, 44, 16],
    // 21
    [4, 144, 116, 4, 145, 117],
    [17, 68, 42],
    [17, 50, 22, 6, 51, 23],
    [19, 46, 16, 6, 47, 17],
    // 22
    [2, 139, 111, 7, 140, 112],
    [17, 74, 46],
    [7, 54, 24, 16, 55, 25],
    [34, 37, 13],
    // 23
    [4, 151, 121, 5, 152, 122],
    [4, 75, 47, 14, 76, 48],
    [11, 54, 24, 14, 55, 25],
    [16, 45, 15, 14, 46, 16],
    // 24
    [6, 147, 117, 4, 148, 118],
    [6, 73, 45, 14, 74, 46],
    [11, 54, 24, 16, 55, 25],
    [30, 46, 16, 2, 47, 17],
    // 25
    [8, 132, 106, 4, 133, 107],
    [8, 75, 47, 13, 76, 48],
    [7, 54, 24, 22, 55, 25],
    [22, 45, 15, 13, 46, 16],
    // 26
    [10, 142, 114, 2, 143, 115],
    [19, 74, 46, 4, 75, 47],
    [28, 50, 22, 6, 51, 23],
    [33, 46, 16, 4, 47, 17],
    // 27
    [8, 152, 122, 4, 153, 123],
    [22, 73, 45, 3, 74, 46],
    [8, 53, 23, 26, 54, 24],
    [12, 45, 15, 28, 46, 16],
    // 28
    [3, 147, 117, 10, 148, 118],
    [3, 73, 45, 23, 74, 46],
    [4, 54, 24, 31, 55, 25],
    [11, 45, 15, 31, 46, 16],
    // 29
    [7, 146, 116, 7, 147, 117],
    [21, 73, 45, 7, 74, 46],
    [1, 53, 23, 37, 54, 24],
    [19, 45, 15, 26, 46, 16],
    // 30
    [5, 145, 115, 10, 146, 116],
    [19, 75, 47, 10, 76, 48],
    [15, 54, 24, 25, 55, 25],
    [23, 45, 15, 25, 46, 16],
    // 31
    [13, 145, 115, 3, 146, 116],
    [2, 74, 46, 29, 75, 47],
    [42, 54, 24, 1, 55, 25],
    [23, 45, 15, 28, 46, 16],
    // 32
    [17, 145, 115],
    [10, 74, 46, 23, 75, 47],
    [10, 54, 24, 35, 55, 25],
    [19, 45, 15, 35, 46, 16],
    // 33
    [17, 145, 115, 1, 146, 116],
    [14, 74, 46, 21, 75, 47],
    [29, 54, 24, 19, 55, 25],
    [11, 45, 15, 46, 46, 16],
    // 34
    [13, 145, 115, 6, 146, 116],
    [14, 74, 46, 23, 75, 47],
    [44, 54, 24, 7, 55, 25],
    [59, 46, 16, 1, 47, 17],
    // 35
    [12, 151, 121, 7, 152, 122],
    [12, 75, 47, 26, 76, 48],
    [39, 54, 24, 14, 55, 25],
    [22, 45, 15, 41, 46, 16],
    // 36
    [6, 151, 121, 14, 152, 122],
    [6, 75, 47, 34, 76, 48],
    [46, 54, 24, 10, 55, 25],
    [2, 45, 15, 64, 46, 16],
    // 37
    [17, 152, 122, 4, 153, 123],
    [29, 74, 46, 14, 75, 47],
    [49, 54, 24, 10, 55, 25],
    [24, 45, 15, 46, 46, 16],
    // 38
    [4, 152, 122, 18, 153, 123],
    [13, 74, 46, 32, 75, 47],
    [48, 54, 24, 14, 55, 25],
    [42, 45, 15, 32, 46, 16],
    // 39
    [20, 147, 117, 4, 148, 118],
    [40, 75, 47, 7, 76, 48],
    [43, 54, 24, 22, 55, 25],
    [10, 45, 15, 67, 46, 16],
    // 40
    [19, 148, 118, 6, 149, 119],
    [18, 75, 47, 31, 76, 48],
    [34, 54, 24, 34, 55, 25],
    [20, 45, 15, 61, 46, 16]
  ];
  const qrRSBlock = function(totalCount, dataCount) {
    const _this2 = {};
    _this2.totalCount = totalCount;
    _this2.dataCount = dataCount;
    return _this2;
  };
  const _this = {};
  const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
    switch (errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H:
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default:
        return void 0;
    }
  };
  _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
    const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
    if (typeof rsBlock == "undefined") {
      throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
    }
    const length = rsBlock.length / 3;
    const list = [];
    for (let i = 0; i < length; i += 1) {
      const count = rsBlock[i * 3 + 0];
      const totalCount = rsBlock[i * 3 + 1];
      const dataCount = rsBlock[i * 3 + 2];
      for (let j = 0; j < count; j += 1) {
        list.push(qrRSBlock(totalCount, dataCount));
      }
    }
    return list;
  };
  return _this;
})();
var qrBitBuffer = function() {
  const _buffer = [];
  let _length = 0;
  const _this = {};
  _this.getBuffer = function() {
    return _buffer;
  };
  _this.getAt = function(index) {
    const bufIndex = Math.floor(index / 8);
    return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
  };
  _this.put = function(num, length) {
    for (let i = 0; i < length; i += 1) {
      _this.putBit((num >>> length - i - 1 & 1) == 1);
    }
  };
  _this.getLengthInBits = function() {
    return _length;
  };
  _this.putBit = function(bit) {
    const bufIndex = Math.floor(_length / 8);
    if (_buffer.length <= bufIndex) {
      _buffer.push(0);
    }
    if (bit) {
      _buffer[bufIndex] |= 128 >>> _length % 8;
    }
    _length += 1;
  };
  return _this;
};
var qrNumber = function(data) {
  const _mode = QRMode.MODE_NUMBER;
  const _data = data;
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _data.length;
  };
  _this.write = function(buffer) {
    const data2 = _data;
    let i = 0;
    while (i + 2 < data2.length) {
      buffer.put(strToNum(data2.substring(i, i + 3)), 10);
      i += 3;
    }
    if (i < data2.length) {
      if (data2.length - i == 1) {
        buffer.put(strToNum(data2.substring(i, i + 1)), 4);
      } else if (data2.length - i == 2) {
        buffer.put(strToNum(data2.substring(i, i + 2)), 7);
      }
    }
  };
  const strToNum = function(s) {
    let num = 0;
    for (let i = 0; i < s.length; i += 1) {
      num = num * 10 + chatToNum(s.charAt(i));
    }
    return num;
  };
  const chatToNum = function(c) {
    if ("0" <= c && c <= "9") {
      return c.charCodeAt(0) - "0".charCodeAt(0);
    }
    throw "illegal char :" + c;
  };
  return _this;
};
var qrAlphaNum = function(data) {
  const _mode = QRMode.MODE_ALPHA_NUM;
  const _data = data;
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _data.length;
  };
  _this.write = function(buffer) {
    const s = _data;
    let i = 0;
    while (i + 1 < s.length) {
      buffer.put(
        getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)),
        11
      );
      i += 2;
    }
    if (i < s.length) {
      buffer.put(getCode(s.charAt(i)), 6);
    }
  };
  const getCode = function(c) {
    if ("0" <= c && c <= "9") {
      return c.charCodeAt(0) - "0".charCodeAt(0);
    } else if ("A" <= c && c <= "Z") {
      return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
    } else {
      switch (c) {
        case " ":
          return 36;
        case "$":
          return 37;
        case "%":
          return 38;
        case "*":
          return 39;
        case "+":
          return 40;
        case "-":
          return 41;
        case ".":
          return 42;
        case "/":
          return 43;
        case ":":
          return 44;
        default:
          throw "illegal char :" + c;
      }
    }
  };
  return _this;
};
var qr8BitByte = function(data) {
  const _mode = QRMode.MODE_8BIT_BYTE;
  const _data = data;
  const _bytes = qrcode.stringToBytes(data);
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return _bytes.length;
  };
  _this.write = function(buffer) {
    for (let i = 0; i < _bytes.length; i += 1) {
      buffer.put(_bytes[i], 8);
    }
  };
  return _this;
};
var qrKanji = function(data) {
  const _mode = QRMode.MODE_KANJI;
  const _data = data;
  const stringToBytes2 = qrcode.stringToBytes;
  !(function(c, code) {
    const test = stringToBytes2(c);
    if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
      throw "sjis not supported.";
    }
  })("\u53CB", 38726);
  const _bytes = stringToBytes2(data);
  const _this = {};
  _this.getMode = function() {
    return _mode;
  };
  _this.getLength = function(buffer) {
    return ~~(_bytes.length / 2);
  };
  _this.write = function(buffer) {
    const data2 = _bytes;
    let i = 0;
    while (i + 1 < data2.length) {
      let c = (255 & data2[i]) << 8 | 255 & data2[i + 1];
      if (33088 <= c && c <= 40956) {
        c -= 33088;
      } else if (57408 <= c && c <= 60351) {
        c -= 49472;
      } else {
        throw "illegal char at " + (i + 1) + "/" + c;
      }
      c = (c >>> 8 & 255) * 192 + (c & 255);
      buffer.put(c, 13);
      i += 2;
    }
    if (i < data2.length) {
      throw "illegal char at " + (i + 1);
    }
  };
  return _this;
};
var byteArrayOutputStream = function() {
  const _bytes = [];
  const _this = {};
  _this.writeByte = function(b) {
    _bytes.push(b & 255);
  };
  _this.writeShort = function(i) {
    _this.writeByte(i);
    _this.writeByte(i >>> 8);
  };
  _this.writeBytes = function(b, off, len) {
    off = off || 0;
    len = len || b.length;
    for (let i = 0; i < len; i += 1) {
      _this.writeByte(b[i + off]);
    }
  };
  _this.writeString = function(s) {
    for (let i = 0; i < s.length; i += 1) {
      _this.writeByte(s.charCodeAt(i));
    }
  };
  _this.toByteArray = function() {
    return _bytes;
  };
  _this.toString = function() {
    let s = "";
    s += "[";
    for (let i = 0; i < _bytes.length; i += 1) {
      if (i > 0) {
        s += ",";
      }
      s += _bytes[i];
    }
    s += "]";
    return s;
  };
  return _this;
};
var base64EncodeOutputStream = function() {
  let _buffer = 0;
  let _buflen = 0;
  let _length = 0;
  let _base64 = "";
  const _this = {};
  const writeEncoded = function(b) {
    _base64 += String.fromCharCode(encode(b & 63));
  };
  const encode = function(n) {
    if (n < 0) {
      throw "n:" + n;
    } else if (n < 26) {
      return 65 + n;
    } else if (n < 52) {
      return 97 + (n - 26);
    } else if (n < 62) {
      return 48 + (n - 52);
    } else if (n == 62) {
      return 43;
    } else if (n == 63) {
      return 47;
    } else {
      throw "n:" + n;
    }
  };
  _this.writeByte = function(n) {
    _buffer = _buffer << 8 | n & 255;
    _buflen += 8;
    _length += 1;
    while (_buflen >= 6) {
      writeEncoded(_buffer >>> _buflen - 6);
      _buflen -= 6;
    }
  };
  _this.flush = function() {
    if (_buflen > 0) {
      writeEncoded(_buffer << 6 - _buflen);
      _buffer = 0;
      _buflen = 0;
    }
    if (_length % 3 != 0) {
      const padlen = 3 - _length % 3;
      for (let i = 0; i < padlen; i += 1) {
        _base64 += "=";
      }
    }
  };
  _this.toString = function() {
    return _base64;
  };
  return _this;
};
var base64DecodeInputStream = function(str) {
  const _str = str;
  let _pos = 0;
  let _buffer = 0;
  let _buflen = 0;
  const _this = {};
  _this.read = function() {
    while (_buflen < 8) {
      if (_pos >= _str.length) {
        if (_buflen == 0) {
          return -1;
        }
        throw "unexpected end of file./" + _buflen;
      }
      const c = _str.charAt(_pos);
      _pos += 1;
      if (c == "=") {
        _buflen = 0;
        return -1;
      } else if (c.match(/^\s$/)) {
        continue;
      }
      _buffer = _buffer << 6 | decode(c.charCodeAt(0));
      _buflen += 6;
    }
    const n = _buffer >>> _buflen - 8 & 255;
    _buflen -= 8;
    return n;
  };
  const decode = function(c) {
    if (65 <= c && c <= 90) {
      return c - 65;
    } else if (97 <= c && c <= 122) {
      return c - 97 + 26;
    } else if (48 <= c && c <= 57) {
      return c - 48 + 52;
    } else if (c == 43) {
      return 62;
    } else if (c == 47) {
      return 63;
    } else {
      throw "c:" + c;
    }
  };
  return _this;
};
var gifImage = function(width, height) {
  const _width = width;
  const _height = height;
  const _data = new Array(width * height);
  const _this = {};
  _this.setPixel = function(x, y, pixel) {
    _data[y * _width + x] = pixel;
  };
  _this.write = function(out) {
    out.writeString("GIF87a");
    out.writeShort(_width);
    out.writeShort(_height);
    out.writeByte(128);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(0);
    out.writeByte(255);
    out.writeByte(255);
    out.writeByte(255);
    out.writeString(",");
    out.writeShort(0);
    out.writeShort(0);
    out.writeShort(_width);
    out.writeShort(_height);
    out.writeByte(0);
    const lzwMinCodeSize = 2;
    const raster = getLZWRaster(lzwMinCodeSize);
    out.writeByte(lzwMinCodeSize);
    let offset = 0;
    while (raster.length - offset > 255) {
      out.writeByte(255);
      out.writeBytes(raster, offset, 255);
      offset += 255;
    }
    out.writeByte(raster.length - offset);
    out.writeBytes(raster, offset, raster.length - offset);
    out.writeByte(0);
    out.writeString(";");
  };
  const bitOutputStream = function(out) {
    const _out = out;
    let _bitLength = 0;
    let _bitBuffer = 0;
    const _this2 = {};
    _this2.write = function(data, length) {
      if (data >>> length != 0) {
        throw "length over";
      }
      while (_bitLength + length >= 8) {
        _out.writeByte(255 & (data << _bitLength | _bitBuffer));
        length -= 8 - _bitLength;
        data >>>= 8 - _bitLength;
        _bitBuffer = 0;
        _bitLength = 0;
      }
      _bitBuffer = data << _bitLength | _bitBuffer;
      _bitLength = _bitLength + length;
    };
    _this2.flush = function() {
      if (_bitLength > 0) {
        _out.writeByte(_bitBuffer);
      }
    };
    return _this2;
  };
  const getLZWRaster = function(lzwMinCodeSize) {
    const clearCode = 1 << lzwMinCodeSize;
    const endCode = (1 << lzwMinCodeSize) + 1;
    let bitLength = lzwMinCodeSize + 1;
    const table = lzwTable();
    for (let i = 0; i < clearCode; i += 1) {
      table.add(String.fromCharCode(i));
    }
    table.add(String.fromCharCode(clearCode));
    table.add(String.fromCharCode(endCode));
    const byteOut = byteArrayOutputStream();
    const bitOut = bitOutputStream(byteOut);
    bitOut.write(clearCode, bitLength);
    let dataIndex = 0;
    let s = String.fromCharCode(_data[dataIndex]);
    dataIndex += 1;
    while (dataIndex < _data.length) {
      const c = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;
      if (table.contains(s + c)) {
        s = s + c;
      } else {
        bitOut.write(table.indexOf(s), bitLength);
        if (table.size() < 4095) {
          if (table.size() == 1 << bitLength) {
            bitLength += 1;
          }
          table.add(s + c);
        }
        s = c;
      }
    }
    bitOut.write(table.indexOf(s), bitLength);
    bitOut.write(endCode, bitLength);
    bitOut.flush();
    return byteOut.toByteArray();
  };
  const lzwTable = function() {
    const _map = {};
    let _size = 0;
    const _this2 = {};
    _this2.add = function(key) {
      if (_this2.contains(key)) {
        throw "dup key:" + key;
      }
      _map[key] = _size;
      _size += 1;
    };
    _this2.size = function() {
      return _size;
    };
    _this2.indexOf = function(key) {
      return _map[key];
    };
    _this2.contains = function(key) {
      return typeof _map[key] != "undefined";
    };
    return _this2;
  };
  return _this;
};
var createDataURL = function(width, height, getPixel) {
  const gif = gifImage(width, height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      gif.setPixel(x, y, getPixel(x, y));
    }
  }
  const b = byteArrayOutputStream();
  gif.write(b);
  const base64 = base64EncodeOutputStream();
  const bytes = b.toByteArray();
  for (let i = 0; i < bytes.length; i += 1) {
    base64.writeByte(bytes[i]);
  }
  base64.flush();
  return "data:image/gif;base64," + base64;
};
var qrcode_default = qrcode;
var stringToBytes = qrcode.stringToBytes;

// src/client/qr.tsx
var h = React.createElement;
var QUIET_ZONE_MODULES = 4;
function buildMatrixPath(value) {
  const qr = qrcode_default(0, "M");
  qr.addData(value);
  qr.make();
  const size = qr.getModuleCount();
  let path = "";
  for (let row = 0; row < size; row += 1) {
    let column = 0;
    while (column < size) {
      if (!qr.isDark(row, column)) {
        column += 1;
        continue;
      }
      const start = column;
      while (column < size && qr.isDark(row, column)) column += 1;
      const width = column - start;
      path += `M${start + QUIET_ZONE_MODULES},${row + QUIET_ZONE_MODULES}h${width}v1h-${width}z`;
    }
  }
  return { size, path };
}
function QrCode({ value, label }) {
  const matrix = React.useMemo(() => buildMatrixPath(value), [value]);
  const viewSize = matrix.size + QUIET_ZONE_MODULES * 2;
  return /* @__PURE__ */ h(
    "svg",
    {
      className: "dsh-lan-qr",
      viewBox: `0 0 ${viewSize} ${viewSize}`,
      role: "img",
      "aria-label": label,
      xmlns: "http://www.w3.org/2000/svg"
    },
    /* @__PURE__ */ h("title", null, label),
    /* @__PURE__ */ h("rect", { width: viewSize, height: viewSize, fill: "#ffffff" }),
    /* @__PURE__ */ h("path", { d: matrix.path, fill: "#101317", shapeRendering: "crispEdges" })
  );
}

// src/client/styles.ts
var styles = String.raw`
.dsh-lan-section {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 720px;
  min-width: 0;
  gap: 12px;
  color: var(--dsw-alias-label-primary);
  container-type: inline-size;
}
.dsh-lan-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}
.dsh-lan-title {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-lan-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
}
.dsh-lan-badge-error {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, transparent);
}
.dsh-lan-intro {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-card {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-width: 0;
  gap: 16px;
  padding: 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
}
.dsh-lan-toggle-row {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  min-width: 0;
  gap: 12px;
}
.dsh-lan-toggle {
  display: inline-flex;
  align-items: flex-start;
  min-width: 0;
  gap: 12px;
  cursor: pointer;
}
.dsh-lan-checkbox {
  flex: none;
  inline-size: 18px;
  block-size: 18px;
  margin: 3px 0 0;
  accent-color: var(--dsw-alias-brand-primary);
  cursor: inherit;
}
.dsh-lan-checkbox:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-lan-checkbox:disabled {
  cursor: not-allowed;
}
.dsh-lan-toggle-label {
  font-size: 14px;
  line-height: 22px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-lan-toggle-hint {
  display: block;
  margin: 4px 0 0 30px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-busy {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: 6px;
  margin-inline-start: auto;
  font-size: 12px;
  line-height: 22px;
  color: var(--dsw-alias-label-secondary);
  white-space: nowrap;
}
.dsh-lan-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 14px;
}
.dsh-lan-muted {
  margin: 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-loading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 6px 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-spinner {
  flex: none;
  inline-size: 14px;
  block-size: 14px;
  box-sizing: border-box;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: dsh-lan-spin 0.9s linear infinite;
}
@keyframes dsh-lan-spin {
  to { transform: rotate(360deg); }
}
.dsh-lan-alert {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.dsh-lan-alert-title {
  color: var(--dsw-alias-state-error-primary);
  font-weight: 500;
}
.dsh-lan-details {
  margin-top: 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-lan-details > summary {
  cursor: pointer;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-details > summary:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-lan-caution {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent);
  border-radius: var(--dsw-radius-lg);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.dsh-lan-detail {
  display: block;
  margin-top: 2px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-lan-retry {
  align-self: flex-start;
  height: 28px;
  margin-top: 8px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-lan-retry:hover {
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-lan-retry:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-lan-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dsh-lan-select {
  box-sizing: border-box;
  width: 100%;
  max-width: 280px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.dsh-lan-select:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsh-lan-select:disabled {
  opacity: 0.6;
}
.dsh-lan-qr-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  min-width: 0;
  gap: 12px;
  padding: 20px 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-2);
  text-align: center;
}
.dsh-lan-subtitle {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-lan-qr-frame {
  box-sizing: border-box;
  width: min(248px, 100%);
  padding: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: #ffffff;
}
.dsh-lan-qr {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
}
.dsh-lan-url {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  text-align: left;
}
.dsh-lan-url-label {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-url-code {
  display: block;
  width: 100%;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}
.dsh-lan-open {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 28px;
  padding: 0 12px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-brand-primary);
  font-size: 13px;
  line-height: 20px;
  text-decoration: none;
}
.dsh-lan-open:hover {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.dsh-lan-open:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-lan-note {
  margin: 0;
  max-width: 54ch;
  font-size: 12.5px;
  line-height: 19px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.dsh-lan-warning {
  margin: 0;
  max-width: 54ch;
  padding-top: 12px;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent);
  font-size: 12.5px;
  line-height: 19px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.dsh-lan-subsection {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 12px;
  margin-top: 8px;
  padding-top: 20px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.dsh-lan-remote-title {
  margin: 0;
  font-size: 15px;
  line-height: 23px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-lan-form {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 12px;
}
.dsh-lan-input {
  box-sizing: border-box;
  width: 100%;
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}
.dsh-lan-input-short {
  max-width: 160px;
}
.dsh-lan-input:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsh-lan-input:disabled {
  opacity: 0.6;
}
.dsh-lan-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.dsh-lan-button {
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-brand-primary);
  border-radius: var(--dsw-radius-sm);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
  color: var(--dsw-alias-brand-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-lan-button:hover {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
}
.dsh-lan-button:disabled {
  opacity: 0.6;
  cursor: default;
}
.dsh-lan-button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-lan-logs-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}
.dsh-lan-logs-heading {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}
.dsh-lan-log-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.dsh-lan-log-list {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.dsh-lan-log-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 12px;
  min-width: 0;
  padding: 8px 0;
  border-top: 1px solid var(--dsw-alias-border-l1);
  font-size: 12.5px;
  line-height: 19px;
}
.dsh-lan-log-head {
  padding-top: 0;
  border-top: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.dsh-lan-log-time {
  flex: 0 0 auto;
  min-width: 145px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
}
.dsh-lan-log-ip {
  flex: 0 0 auto;
  min-width: 110px;
  color: var(--dsw-alias-label-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
}
.dsh-lan-log-event {
  flex: 1 1 auto;
  min-width: 120px;
  font-weight: 500;
}
.dsh-lan-log-event-neutral { color: var(--dsw-alias-label-secondary); }
.dsh-lan-log-event-success { color: var(--dsw-alias-state-success-primary); }
.dsh-lan-log-event-warning { color: var(--dsw-alias-state-warn-primary); }
.dsh-lan-log-event-error { color: var(--dsw-alias-state-error-primary); }
.dsh-lan-log-detail {
  flex: 0 0 auto;
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  overflow-wrap: anywhere;
}
@container (max-width: 480px) {
  .dsh-lan-qr-card {
    padding: 16px 12px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-lan-spinner { animation: none; }
}
`;

// src/shared/constants.ts
var SECTION_ID = "lan-service";
var LOCALE_NAMESPACE = "lanService";
var API_STATE_PATH = "/api/lan-service/state";
var API_CONFIG_PATH = "/api/lan-service/config";
var API_LOGS_PATH = "/api/lan-service/logs";
var API_LOGS_CLEAR_PATH = "/api/lan-service/logs/clear";

// src/shared/ip.ts
function isPrivateIPv4(address) {
  const parts = address.split(".");
  if (parts.length !== 4) return false;
  const octets = parts.map(Number);
  if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) return false;
  const [first = -1, second = -1] = octets;
  return first === 10 || first === 192 && second === 168 || first === 172 && second >= 16 && second <= 31;
}

// src/client/index.tsx
var h2 = React2.createElement;
var Fragment2 = React2.Fragment;
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isRemoteState(value) {
  if (!isRecord(value)) return false;
  return typeof value.enabled === "boolean" && typeof value.running === "boolean" && typeof value.connected === "boolean" && typeof value.phase === "string" && typeof value.writable === "boolean" && typeof value.serverAddr === "string" && typeof value.serverPort === "number" && typeof value.publicUrl === "string" && typeof value.frpcPath === "string" && typeof value.hasToken === "boolean" && (value.entryUrl === null || typeof value.entryUrl === "string") && (value.error === null || isRecord(value.error));
}
function isLanServiceState(value) {
  if (!isRecord(value)) return false;
  return typeof value.enabled === "boolean" && typeof value.running === "boolean" && typeof value.writable === "boolean" && typeof value.port === "number" && (typeof value.address === "string" || value.address === null) && Array.isArray(value.addresses) && (typeof value.entryUrl === "string" || value.entryUrl === null) && (typeof value.appUrl === "string" || value.appUrl === null) && (value.error === null || isRecord(value.error)) && (value.viewer === "local" || value.viewer === "lan" || value.viewer === "remote") && typeof value.logsViewable === "boolean" && isRemoteState(value.remote);
}
var REMOTE_LOG_EVENTS = [
  "portal_opened",
  "login_success",
  "login_failed",
  "rate_limited",
  "direct_login_success",
  "direct_login_failed",
  "direct_login_blocked"
];
function isAccessLogEntry(value) {
  return isRecord(value) && typeof value.id === "string" && typeof value.at === "string" && typeof value.sourceIp === "string" && typeof value.host === "string" && typeof value.event === "string" && REMOTE_LOG_EVENTS.includes(value.event) && (value.detail === void 0 || typeof value.detail === "string");
}
function apiUrl(path) {
  return new URL(path.replace(/^\//u, ""), new URL("./", document.baseURI)).href;
}
var LanRequestError = class extends Error {
  code;
  constructor(code, message) {
    super(message);
    this.name = "LanRequestError";
    this.code = code;
  }
};
async function readStateResponse(response) {
  let body;
  try {
    body = await response.json();
  } catch {
    throw new LanRequestError("invalid_response", `HTTP ${response.status}`);
  }
  if (!response.ok) {
    const error = isRecord(body) && isRecord(body.error) ? body.error : null;
    const code = error !== null && typeof error.code === "string" ? error.code : "request_failed";
    const message = error !== null && typeof error.message === "string" ? error.message : `HTTP ${response.status}`;
    throw new LanRequestError(code, message);
  }
  if (!isLanServiceState(body)) throw new LanRequestError("invalid_response", "Unexpected state response");
  return body;
}
async function fetchState() {
  const response = await fetch(apiUrl(API_STATE_PATH), {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
    headers: { accept: "application/json" }
  });
  return readStateResponse(response);
}
async function saveSettings(patch) {
  const response = await fetch(apiUrl(API_CONFIG_PATH), {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify(patch)
  });
  return readStateResponse(response);
}
async function readLogsResponse(response) {
  let body;
  try {
    body = await response.json();
  } catch {
    throw new LanRequestError("invalid_response", `HTTP ${response.status}`);
  }
  if (!response.ok) {
    const error = isRecord(body) && isRecord(body.error) ? body.error : null;
    const message = error !== null && typeof error.message === "string" ? error.message : `HTTP ${response.status}`;
    throw new LanRequestError(error !== null && typeof error.code === "string" ? error.code : "logs_failed", message);
  }
  const state = body;
  if (!isRecord(state) || !Array.isArray(state.entries)) {
    throw new LanRequestError("invalid_response", "Unexpected logs response");
  }
  return state.entries.filter(isAccessLogEntry);
}
async function fetchRemoteLogs() {
  const response = await fetch(apiUrl(API_LOGS_PATH), {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
    headers: { accept: "application/json" }
  });
  return readLogsResponse(response);
}
async function clearRemoteLogs() {
  const response = await fetch(apiUrl(API_LOGS_CLEAR_PATH), {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: "{}"
  });
  return readLogsResponse(response);
}
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
function useLanData() {
  const [state, setState] = React2.useState(null);
  const [phase, setPhase] = React2.useState("loading");
  const [busy, setBusy] = React2.useState(false);
  const [actionError, setActionError] = React2.useState(null);
  const [pendingEnabled, setPendingEnabled] = React2.useState(null);
  const [pendingRemoteEnabled, setPendingRemoteEnabled] = React2.useState(null);
  const alive = React2.useRef(true);
  React2.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const reload = React2.useCallback(() => {
    setPhase("loading");
    setActionError(null);
    setPendingEnabled(null);
    setPendingRemoteEnabled(null);
    void fetchState().then(
      (next) => {
        if (!alive.current) return;
        setState(next);
        setPendingEnabled(null);
        setPendingRemoteEnabled(null);
        setPhase("ready");
      },
      () => {
        if (!alive.current) return;
        setPendingEnabled(null);
        setPendingRemoteEnabled(null);
        setPhase("error");
      }
    );
  }, []);
  React2.useEffect(() => {
    reload();
  }, [reload]);
  const update = React2.useCallback((patch) => {
    setBusy(true);
    setActionError(null);
    if (patch.enabled !== void 0) setPendingEnabled(patch.enabled);
    if (patch.remoteEnabled !== void 0) setPendingRemoteEnabled(patch.remoteEnabled);
    return saveSettings(patch).then(
      (next) => {
        if (!alive.current) return null;
        setState(next);
        setPendingEnabled(null);
        setPendingRemoteEnabled(null);
        setPhase("ready");
        return next;
      },
      (error) => {
        if (!alive.current) return null;
        setPendingEnabled(null);
        setPendingRemoteEnabled(null);
        setActionError(errorMessage(error));
        return null;
      }
    ).finally(() => {
      if (alive.current) setBusy(false);
    });
  }, []);
  return { state, phase, busy, actionError, pendingEnabled, pendingRemoteEnabled, reload, update };
}
function useRemoteLogs(viewable) {
  const [entries, setEntries] = React2.useState([]);
  const [phase, setPhase] = React2.useState("idle");
  const alive = React2.useRef(true);
  React2.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const reload = React2.useCallback(() => {
    if (!viewable) {
      setEntries([]);
      setPhase("idle");
      return;
    }
    setPhase("loading");
    void fetchRemoteLogs().then(
      (next) => {
        if (!alive.current) return;
        setEntries(next);
        setPhase("ready");
      },
      () => {
        if (alive.current) setPhase("error");
      }
    );
  }, [viewable]);
  const clear = React2.useCallback(() => {
    if (!viewable) return;
    setPhase("loading");
    void clearRemoteLogs().then(
      (next) => {
        if (!alive.current) return;
        setEntries(next);
        setPhase("ready");
      },
      () => {
        if (alive.current) setPhase("error");
      }
    );
  }, [viewable]);
  React2.useEffect(() => {
    reload();
  }, [reload]);
  return { entries, phase, reload, clear };
}
function errorCopy(t, state) {
  const error = state.error;
  const key = error?.code === "unsupported-upstream-tls" || error?.code === "no-lan-address" || error?.code === "listen-failed" || error?.code === "invalid-config" || error?.code === "internal" ? error.code : "internal";
  return t(key, { port: String(state.port) });
}
function remoteErrorCopy(t, remote, port) {
  const code = remote.error?.code;
  if (code !== void 0 && Object.prototype.hasOwnProperty.call(en, code)) {
    return t(code, { port: String(port) });
  }
  return t("frpc-start-failed");
}
var LOG_EVENT_KEYS = {
  portal_opened: "logEventPortalOpened",
  login_success: "logEventLoginSuccess",
  login_failed: "logEventLoginFailed",
  rate_limited: "logEventRateLimited",
  direct_login_success: "logEventDirectLoginSuccess",
  direct_login_failed: "logEventDirectLoginFailed",
  direct_login_blocked: "logEventDirectLoginBlocked"
};
function eventTone(event) {
  if (event === "login_success" || event === "direct_login_success") return "success";
  if (event === "rate_limited") return "warning";
  if (event === "login_failed" || event === "direct_login_failed" || event === "direct_login_blocked") return "error";
  return "neutral";
}
function formatLogTime(at) {
  const date = new Date(at);
  return Number.isNaN(date.getTime()) ? at : date.toLocaleString();
}
function remoteBadge(t, enabled, phase) {
  if (!enabled) return t("statusOff");
  if (phase === "connected") return t("remoteConnected");
  if (phase === "error") return t("statusFailed");
  return t("remoteConnecting");
}
function remoteFormFromState(state) {
  return {
    serverAddr: state.remote.serverAddr,
    serverPort: String(state.remote.serverPort),
    publicUrl: state.remote.publicUrl,
    frpcPath: state.remote.frpcPath,
    token: ""
  };
}
function LanServiceSettings({ t }) {
  const {
    state,
    phase,
    busy,
    actionError,
    pendingEnabled,
    pendingRemoteEnabled,
    reload,
    update
  } = useLanData();
  const logsViewable = state?.logsViewable === true;
  const logs = useRemoteLogs(logsViewable);
  const effectiveEnabled = pendingEnabled ?? state?.enabled ?? false;
  const effectiveRemoteEnabled = pendingRemoteEnabled ?? state?.remote.enabled ?? false;
  const [remoteForm, setRemoteForm] = React2.useState({
    serverAddr: "",
    serverPort: "7000",
    publicUrl: "",
    frpcPath: "",
    token: ""
  });
  const initialized = React2.useRef(false);
  React2.useEffect(() => {
    if (state === null || initialized.current) return;
    initialized.current = true;
    setRemoteForm(remoteFormFromState(state));
  }, [state]);
  React2.useEffect(() => {
    if (state === null || !state.remote.enabled || state.remote.phase !== "starting") return;
    const timer = setInterval(() => {
      reload();
    }, 2e3);
    return () => {
      clearInterval(timer);
    };
  }, [state?.remote.enabled, state?.remote.phase, reload]);
  let lanBadge = null;
  if (state !== null) {
    if (!effectiveEnabled) lanBadge = t("statusOff");
    else if (state.running) lanBadge = t("statusOn");
    else if (state.error !== null && pendingEnabled === null) lanBadge = t("statusFailed");
    else lanBadge = t("statusStarting");
  }
  const lanBadgeError = state?.error !== null && state?.error !== void 0 && effectiveEnabled && pendingEnabled === null;
  const remoteBadgeText = state === null ? null : remoteBadge(t, effectiveRemoteEnabled, state.remote.phase);
  const remoteBadgeError = state?.remote.error !== null && state?.remote.error !== void 0 && effectiveRemoteEnabled && pendingRemoteEnabled === null;
  const syncForm = (next) => {
    setRemoteForm(remoteFormFromState(next));
  };
  const buildRemotePatch = (enabledOverride) => {
    const parsedPort = Number(remoteForm.serverPort);
    return {
      ...enabledOverride === void 0 ? {} : { remoteEnabled: enabledOverride },
      remoteServerAddr: remoteForm.serverAddr.trim(),
      remoteServerPort: Number.isFinite(parsedPort) ? parsedPort : 0,
      remotePublicUrl: remoteForm.publicUrl.trim(),
      remoteFrpcPath: remoteForm.frpcPath.trim(),
      ...remoteForm.token.trim() === "" ? {} : { remoteToken: remoteForm.token.trim() }
    };
  };
  const saveRemote = (enabledOverride) => {
    void update(buildRemotePatch(enabledOverride)).then((next) => {
      if (next !== null) syncForm(next);
    });
  };
  const clearToken = () => {
    void update({ remoteToken: null }).then((next) => {
      if (next !== null) setRemoteForm((previous) => ({ ...previous, token: "" }));
    });
  };
  const retryRemote = () => {
    if (state === null) return;
    void update({ remoteEnabled: state.remote.enabled });
  };
  const clearLogs = () => {
    logs.clear();
  };
  return /* @__PURE__ */ h2("section", { className: "dsh-lan-section", "aria-labelledby": "dsh-lan-title" }, /* @__PURE__ */ h2("style", null, styles), /* @__PURE__ */ h2("header", { className: "dsh-lan-header" }, /* @__PURE__ */ h2("h2", { className: "dsh-lan-title", id: "dsh-lan-title" }, t("title")), lanBadge !== null && /* @__PURE__ */ h2(
    "span",
    {
      className: `dsh-lan-badge${lanBadgeError ? " dsh-lan-badge-error" : ""}`,
      role: "status",
      "aria-live": "polite"
    },
    lanBadge
  )), /* @__PURE__ */ h2("p", { className: "dsh-lan-intro" }, t("intro")), state === null && phase === "loading" && /* @__PURE__ */ h2("p", { className: "dsh-lan-loading", role: "status" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-spinner", "aria-hidden": "true" }), t("loading")), state === null && phase === "error" && /* @__PURE__ */ h2("div", { className: "dsh-lan-alert", role: "alert" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-alert-title" }, t("loadFailed")), /* @__PURE__ */ h2("button", { type: "button", className: "dsh-lan-retry", onClick: reload }, t("retry"))), state !== null && /* @__PURE__ */ h2(Fragment2, null, !state.writable && /* @__PURE__ */ h2("p", { className: "dsh-lan-alert", role: "status" }, t("notWritable")), actionError !== null && /* @__PURE__ */ h2("div", { className: "dsh-lan-alert", role: "alert" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-alert-title" }, t("saveFailed")), /* @__PURE__ */ h2("details", { className: "dsh-lan-details" }, /* @__PURE__ */ h2("summary", null, t("technicalDetails")), /* @__PURE__ */ h2("span", { className: "dsh-lan-detail" }, actionError))), /* @__PURE__ */ h2("div", { className: "dsh-lan-card" }, /* @__PURE__ */ h2("div", { className: "dsh-lan-toggle-row" }, /* @__PURE__ */ h2("label", { className: "dsh-lan-toggle", htmlFor: "dsh-lan-enabled" }, /* @__PURE__ */ h2(
    "input",
    {
      className: "dsh-lan-checkbox",
      id: "dsh-lan-enabled",
      type: "checkbox",
      checked: effectiveEnabled,
      disabled: busy || !state.writable,
      onChange: (event) => {
        void update({ enabled: event.target.checked });
      },
      "aria-describedby": "dsh-lan-enable-hint"
    }
  ), /* @__PURE__ */ h2("span", { className: "dsh-lan-toggle-label" }, t("enableLabel"))), busy && /* @__PURE__ */ h2("span", { className: "dsh-lan-busy", role: "status" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-spinner", "aria-hidden": "true" }), t("updating"))), /* @__PURE__ */ h2("p", { className: "dsh-lan-toggle-hint", id: "dsh-lan-enable-hint" }, t("enableHint")), effectiveEnabled && /* @__PURE__ */ h2("div", { className: "dsh-lan-body" }, state.addresses.length > 1 && state.writable && /* @__PURE__ */ h2("label", { className: "dsh-lan-field" }, /* @__PURE__ */ h2("span", null, t("addressLabel")), /* @__PURE__ */ h2(
    "select",
    {
      className: "dsh-lan-select",
      value: state.address ?? "",
      disabled: busy,
      onChange: (event) => {
        void update({ address: event.target.value });
      },
      "aria-describedby": "dsh-lan-address-hint"
    },
    state.addresses.map((address) => /* @__PURE__ */ h2("option", { key: address, value: address }, isPrivateIPv4(address) ? address : `${address} \xB7 ${t("notPrivateSuffix")}`))
  ), /* @__PURE__ */ h2("span", { className: "dsh-lan-muted", id: "dsh-lan-address-hint" }, t("addressHint"))), state.address !== null && !isPrivateIPv4(state.address) && /* @__PURE__ */ h2("p", { className: "dsh-lan-caution", role: "status" }, t("nonPrivateWarning")), state.error !== null && /* @__PURE__ */ h2("div", { className: "dsh-lan-alert", role: "alert" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-alert-title" }, errorCopy(t, state)), state.error.detail !== void 0 && state.error.detail !== "" && /* @__PURE__ */ h2("details", { className: "dsh-lan-details" }, /* @__PURE__ */ h2("summary", null, t("technicalDetails")), /* @__PURE__ */ h2("span", { className: "dsh-lan-detail" }, state.error.detail)), state.writable && /* @__PURE__ */ h2("button", { type: "button", className: "dsh-lan-retry", disabled: busy, onClick: () => {
    void update({ enabled: state.enabled });
  } }, t("retry"))), state.enabled && !state.running && state.error === null && /* @__PURE__ */ h2("p", { className: "dsh-lan-loading", role: "status" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-spinner", "aria-hidden": "true" }), t("starting")), state.running && state.entryUrl !== null && /* @__PURE__ */ h2("div", { className: "dsh-lan-qr-card" }, /* @__PURE__ */ h2("h3", { className: "dsh-lan-subtitle" }, t("scanTitle")), /* @__PURE__ */ h2("p", { className: "dsh-lan-muted" }, t("scanHint")), /* @__PURE__ */ h2("div", { className: "dsh-lan-qr-frame" }, /* @__PURE__ */ h2(QrCode, { value: state.entryUrl, label: t("qrAlt") })), /* @__PURE__ */ h2("div", { className: "dsh-lan-url" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-url-label" }, t("entryUrl")), /* @__PURE__ */ h2("code", { className: "dsh-lan-url-code" }, state.entryUrl)), /* @__PURE__ */ h2("a", { className: "dsh-lan-open", href: state.entryUrl, target: "_blank", rel: "noreferrer" }, t("openEntry")), /* @__PURE__ */ h2("p", { className: "dsh-lan-note" }, t("afterScan")), /* @__PURE__ */ h2("p", { className: "dsh-lan-note" }, t("firewallHint", { port: String(state.port) })), /* @__PURE__ */ h2("p", { className: "dsh-lan-warning" }, t("securityNote"))))), /* @__PURE__ */ h2("section", { className: "dsh-lan-subsection", "aria-labelledby": "dsh-lan-remote-title" }, /* @__PURE__ */ h2("header", { className: "dsh-lan-header" }, /* @__PURE__ */ h2("h3", { className: "dsh-lan-remote-title", id: "dsh-lan-remote-title" }, t("remoteTitle")), remoteBadgeText !== null && /* @__PURE__ */ h2(
    "span",
    {
      className: `dsh-lan-badge${remoteBadgeError ? " dsh-lan-badge-error" : ""}`,
      role: "status",
      "aria-live": "polite"
    },
    remoteBadgeText
  )), /* @__PURE__ */ h2("p", { className: "dsh-lan-intro" }, t("remoteIntro")), /* @__PURE__ */ h2("div", { className: "dsh-lan-card" }, /* @__PURE__ */ h2("div", { className: "dsh-lan-toggle-row" }, /* @__PURE__ */ h2("label", { className: "dsh-lan-toggle", htmlFor: "dsh-lan-remote-enabled" }, /* @__PURE__ */ h2(
    "input",
    {
      className: "dsh-lan-checkbox",
      id: "dsh-lan-remote-enabled",
      type: "checkbox",
      checked: effectiveRemoteEnabled,
      disabled: busy || !state.writable,
      onChange: (event) => {
        saveRemote(event.target.checked);
      },
      "aria-describedby": "dsh-lan-remote-enable-hint"
    }
  ), /* @__PURE__ */ h2("span", { className: "dsh-lan-toggle-label" }, t("remoteEnableLabel"))), busy && /* @__PURE__ */ h2("span", { className: "dsh-lan-busy", role: "status" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-spinner", "aria-hidden": "true" }), t("updating"))), /* @__PURE__ */ h2("p", { className: "dsh-lan-toggle-hint", id: "dsh-lan-remote-enable-hint" }, t("remoteEnableHint")), effectiveRemoteEnabled && state.remote.phase === "starting" && pendingRemoteEnabled === null && /* @__PURE__ */ h2("p", { className: "dsh-lan-loading", role: "status" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-spinner", "aria-hidden": "true" }), t("remoteConnecting")), state.remote.error !== null && /* @__PURE__ */ h2("div", { className: "dsh-lan-alert", role: "alert" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-alert-title" }, remoteErrorCopy(t, state.remote, state.port)), state.remote.error.detail !== void 0 && state.remote.error.detail !== "" && /* @__PURE__ */ h2("details", { className: "dsh-lan-details" }, /* @__PURE__ */ h2("summary", null, t("technicalDetails")), /* @__PURE__ */ h2("span", { className: "dsh-lan-detail" }, state.remote.error.detail)), state.remote.lastLog !== null && /* @__PURE__ */ h2("details", { className: "dsh-lan-details" }, /* @__PURE__ */ h2("summary", null, t("technicalDetails"), " \xB7 frpc"), /* @__PURE__ */ h2("span", { className: "dsh-lan-detail" }, state.remote.lastLog)), state.writable && /* @__PURE__ */ h2("button", { type: "button", className: "dsh-lan-retry", disabled: busy, onClick: retryRemote }, t("retry"))), /* @__PURE__ */ h2("div", { className: "dsh-lan-form" }, /* @__PURE__ */ h2("label", { className: "dsh-lan-field" }, /* @__PURE__ */ h2("span", null, t("remoteServerAddrLabel")), /* @__PURE__ */ h2(
    "input",
    {
      className: "dsh-lan-input",
      type: "text",
      value: remoteForm.serverAddr,
      disabled: busy || !state.writable,
      spellCheck: false,
      autoComplete: "off",
      onChange: (event) => {
        setRemoteForm((previous) => ({ ...previous, serverAddr: event.target.value }));
      }
    }
  )), /* @__PURE__ */ h2("label", { className: "dsh-lan-field" }, /* @__PURE__ */ h2("span", null, t("remoteServerPortLabel")), /* @__PURE__ */ h2(
    "input",
    {
      className: "dsh-lan-input dsh-lan-input-short",
      type: "number",
      min: 1,
      max: 65535,
      step: 1,
      value: remoteForm.serverPort,
      disabled: busy || !state.writable,
      onChange: (event) => {
        setRemoteForm((previous) => ({ ...previous, serverPort: event.target.value }));
      }
    }
  )), /* @__PURE__ */ h2("label", { className: "dsh-lan-field" }, /* @__PURE__ */ h2("span", null, t("remotePublicUrlLabel")), /* @__PURE__ */ h2(
    "input",
    {
      className: "dsh-lan-input",
      type: "url",
      inputMode: "url",
      value: remoteForm.publicUrl,
      placeholder: "https://dsh.example.com",
      disabled: busy || !state.writable,
      spellCheck: false,
      autoComplete: "off",
      onChange: (event) => {
        setRemoteForm((previous) => ({ ...previous, publicUrl: event.target.value }));
      },
      "aria-describedby": "dsh-lan-remote-public-url-hint"
    }
  ), /* @__PURE__ */ h2("span", { className: "dsh-lan-muted", id: "dsh-lan-remote-public-url-hint" }, t("remotePublicUrlHint"))), /* @__PURE__ */ h2("label", { className: "dsh-lan-field" }, /* @__PURE__ */ h2("span", null, t("remoteTokenLabel")), /* @__PURE__ */ h2(
    "input",
    {
      className: "dsh-lan-input",
      type: "password",
      value: remoteForm.token,
      placeholder: state.remote.hasToken ? t("remoteTokenPlaceholderKeep") : t("remoteTokenPlaceholderNew"),
      disabled: busy || !state.writable,
      spellCheck: false,
      autoComplete: "new-password",
      onChange: (event) => {
        setRemoteForm((previous) => ({ ...previous, token: event.target.value }));
      },
      "aria-describedby": "dsh-lan-remote-token-hint"
    }
  ), /* @__PURE__ */ h2("span", { className: "dsh-lan-muted", id: "dsh-lan-remote-token-hint" }, t("remoteTokenHint"))), /* @__PURE__ */ h2("label", { className: "dsh-lan-field" }, /* @__PURE__ */ h2("span", null, t("remoteFrpcPathLabel")), /* @__PURE__ */ h2(
    "input",
    {
      className: "dsh-lan-input",
      type: "text",
      value: remoteForm.frpcPath,
      disabled: busy || !state.writable,
      spellCheck: false,
      autoComplete: "off",
      onChange: (event) => {
        setRemoteForm((previous) => ({ ...previous, frpcPath: event.target.value }));
      },
      "aria-describedby": "dsh-lan-remote-frpc-path-hint"
    }
  ), /* @__PURE__ */ h2("span", { className: "dsh-lan-muted", id: "dsh-lan-remote-frpc-path-hint" }, t("remoteFrpcPathHint")))), /* @__PURE__ */ h2("div", { className: "dsh-lan-actions" }, /* @__PURE__ */ h2(
    "button",
    {
      type: "button",
      className: "dsh-lan-button",
      disabled: busy || !state.writable,
      onClick: () => {
        saveRemote(void 0);
      }
    },
    t("saveRemote")
  ), state.remote.hasToken && /* @__PURE__ */ h2(
    "button",
    {
      type: "button",
      className: "dsh-lan-retry",
      disabled: busy || !state.writable,
      onClick: clearToken
    },
    t("clearToken")
  )), effectiveRemoteEnabled && state.remote.connected && state.remote.entryUrl !== null && /* @__PURE__ */ h2("div", { className: "dsh-lan-qr-card" }, /* @__PURE__ */ h2("h4", { className: "dsh-lan-subtitle" }, t("remoteScanTitle")), /* @__PURE__ */ h2("p", { className: "dsh-lan-muted" }, t("remoteScanHint")), /* @__PURE__ */ h2("div", { className: "dsh-lan-qr-frame" }, /* @__PURE__ */ h2(QrCode, { value: state.remote.entryUrl, label: t("remoteQrAlt") })), /* @__PURE__ */ h2("div", { className: "dsh-lan-url" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-url-label" }, t("remoteEntryLabel")), /* @__PURE__ */ h2("code", { className: "dsh-lan-url-code" }, state.remote.entryUrl)), /* @__PURE__ */ h2("a", { className: "dsh-lan-open", href: state.remote.entryUrl, target: "_blank", rel: "noreferrer" }, t("openEntry")), /* @__PURE__ */ h2("p", { className: "dsh-lan-note" }, t("remoteDirectNote")))), !state.logsViewable && /* @__PURE__ */ h2("p", { className: "dsh-lan-muted" }, t("remoteLogsHidden")), state.logsViewable && /* @__PURE__ */ h2("div", { className: "dsh-lan-card" }, /* @__PURE__ */ h2("div", { className: "dsh-lan-logs-header" }, /* @__PURE__ */ h2("div", { className: "dsh-lan-logs-heading" }, /* @__PURE__ */ h2("h4", { className: "dsh-lan-subtitle" }, t("remoteLogsTitle")), /* @__PURE__ */ h2("p", { className: "dsh-lan-muted" }, t("remoteLogsHint"))), /* @__PURE__ */ h2("div", { className: "dsh-lan-log-actions" }, /* @__PURE__ */ h2("button", { type: "button", className: "dsh-lan-retry", disabled: logs.phase === "loading", onClick: logs.reload }, t("logsRefresh")), logs.entries.length > 0 && /* @__PURE__ */ h2("button", { type: "button", className: "dsh-lan-retry", disabled: logs.phase === "loading", onClick: clearLogs }, t("logsClear")))), logs.phase === "loading" && logs.entries.length === 0 && /* @__PURE__ */ h2("p", { className: "dsh-lan-loading", role: "status" }, /* @__PURE__ */ h2("span", { className: "dsh-lan-spinner", "aria-hidden": "true" }), t("logsLoading")), logs.phase === "error" && /* @__PURE__ */ h2("p", { className: "dsh-lan-alert", role: "alert" }, t("logsError")), logs.phase === "ready" && logs.entries.length === 0 && /* @__PURE__ */ h2("p", { className: "dsh-lan-muted" }, t("logsEmpty")), logs.entries.length > 0 && /* @__PURE__ */ h2("div", { className: "dsh-lan-log-list" }, /* @__PURE__ */ h2("div", { className: "dsh-lan-log-row dsh-lan-log-head", "aria-hidden": "true" }, /* @__PURE__ */ h2("span", null, t("logColumnTime")), /* @__PURE__ */ h2("span", null, t("logColumnSource")), /* @__PURE__ */ h2("span", null, t("logColumnEvent"))), logs.entries.map((entry) => /* @__PURE__ */ h2("div", { className: "dsh-lan-log-row", key: entry.id }, /* @__PURE__ */ h2("span", { className: "dsh-lan-log-time" }, formatLogTime(entry.at)), /* @__PURE__ */ h2("code", { className: "dsh-lan-log-ip" }, entry.sourceIp), /* @__PURE__ */ h2("span", { className: `dsh-lan-log-event dsh-lan-log-event-${eventTone(entry.event)}` }, t(LOG_EVENT_KEYS[entry.event])), entry.detail !== void 0 && /* @__PURE__ */ h2("span", { className: "dsh-lan-log-detail" }, entry.detail))))))));
}
function LanServiceIcon({ size = 18, active = false }) {
  return /* @__PURE__ */ h2(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: active ? 2 : 1.8,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    /* @__PURE__ */ h2("rect", { x: "3", y: "4", width: "18", height: "12", rx: "2.5" }),
    /* @__PURE__ */ h2("path", { d: "M8 20h8M12 16v4" }),
    /* @__PURE__ */ h2("path", { d: "M8.2 10.2c1.1-1.1 2.4-1.6 3.8-1.6s2.7.5 3.8 1.6" }),
    /* @__PURE__ */ h2("circle", { cx: "12", cy: "11.8", r: "0.9", fill: "currentColor", stroke: "none" })
  );
}
var inject = ["slots", "locale"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(LOCALE_NAMESPACE, { en, zh }), "lan-service: locale dictionaries");
  const t = ctx.locale.bind(LOCALE_NAMESPACE);
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: SECTION_ID,
    order: 26,
    label: () => t("nav"),
    locale: LOCALE_NAMESPACE
  }, LanServiceSettings));
  ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
    name: "settings.section.icon",
    id: SECTION_ID
  }, LanServiceIcon));
}

    return module.exports;
  },
});

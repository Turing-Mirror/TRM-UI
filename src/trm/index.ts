/**
 * TRM UI — 出口。
 *
 * 这个目录**不引用它自己以外的任何东西**（除了 react 和语言包），
 * 产品通过 trm-ui 包引用，画廊直接引用同一份源码。
 * 往里加东西时请守住这条：一旦引了产品自己的模块，模板就退化成了「某个
 * 产品的一部分」，而这正是它要解决的问题。
 */

export { PagePad, PageHead, Block, Group, Btn, ListItem, HelpMark } from "./components/ui";
export { Field, Select, RangeBar, Slider, SliderValue, type SliderValueProps, Toggle, type ToggleProps, Switch } from "./components/controls";
export { TextInput, TextArea, type TextInputProps, type TextAreaProps } from "./components/inputs";
export { ChipInput, type ChipInputProps } from "./components/ChipInput";
export { CodeInput, type CodeInputProps } from "./components/CodeInput";
export { Chip, type ChipProps } from "./components/Chip";
export { QueueList, type QueueListProps, type FlowListProps } from "./components/motion";
export { DataTable, type DataColumn, type DataTableProps } from "./components/DataTable";
export { BarChart, niceTick, type BarChartItem, type BarChartProps } from "./components/BarChart";
export { ConfirmDialog, type ConfirmDialogProps } from "./components/ConfirmDialog";
export { RowGroup, Row, CenterPanel, type RowGroupProps, type RowProps, type CenterPanelProps } from "./components/rows";
export { SegmentControl, type SegmentOption } from "./components/SegmentControl";
export { DialNav, type DialItem } from "./components/DialNav";
export { BottomSheet, type BottomSheetProps } from "./components/Sheet";
export { Tooltip } from "./components/Tooltip";
export { FadeOverflow } from "./components/FadeOverflow";
export { PageHost, PageActive, usePageActive, usePageLeave } from "./components/PageHost";
export { TitleBar, WinBtn, type WindowControls } from "./components/TitleBar";
export { ErrorBoundary } from "./components/ErrorBoundary";

export { createNav, type Nav, type NavDef } from "./lib/nav";
export { copyText } from "./lib/clipboard";
export { trackInputModality } from "./lib/inputModality";
export { BREAKPOINTS, useViewport, useKeyboardOpen, useVisualViewport, type Viewport, type ViewportSize, type VisualBox } from "./lib/viewport";
export {
  inHost,
  call as hostCall,
  configGet,
  configSet,
  hostLocaleStore,
  hostWindowControls,
  logToHost,
  markReady,
  openWindow,
  type HostConfig,
} from "./lib/host";
export {
  applyAppearance,
  type Appearance,
  type ThemeMode,
} from "./lib/appearance";
// 壁纸色调：applyAppearance 自己会用，单独导出是给需要自己算一遍的地方
// （比如设置页想在选图时先预览一下卡片会变多实）。
export {
  sampleWallpaper,
  toneFromPixels,
  NEUTRAL_TONE,
  type WallpaperTone,
} from "./lib/wallpaperTone";

export {
  I18nProvider,
  I18nScope,
  useI18n,
  t,
  setTLocale,
  getTLocale,
  LOCALES,
  DEFAULT_LOCALE,
  detectSystemLocale,
  isLocaleCode,
  type LocaleCode,
  type LocaleStore,
  type TranslateFn,
  type TVars,
} from "./i18n";

export { AccordionGroup, type AccordionItem } from "./components/ui";

// 桌面应用的外壳与内容件
export { Icon, ICON_NAMES, isIconName, type IconName } from "./components/Icon";
export { BUSY_DELAY_MS } from "./components/useDelayedBusy";
export { Tag, Meta, Mark, Bar, Section, DocSection, DocBody, IconBtn, Empty, Tabs, Filters, Pager, pageList, usePaged, type Art, type Tone } from "./components/display";
export { Modal, Drawer, usePresence, useLatest, OUT_MS } from "./components/overlay";
export { Popover, PopoverOwner, Menu, MenuBtn, useMenu, Dropdown, PromptDialog, anchorOf, type Anchor, type MenuItem } from "./components/Menu";
export { Calendar, dayKey, useAnchoredPop } from "./components/Calendar";
export { NoticeProvider, useNotify, Notices, NOTICE_OUT_MS, type Notice, type NoticeInput, type NoticeErrorInput } from "./components/Notices";
export {
  AppBar, Sidebar, SidebarBrand, SidebarItem, SidebarSwitch, SidebarStatus, type SidebarStatusProps, SidebarHead, SidebarHeadBtn, ActivityRow, SIDEBAR_W,
} from "./components/Sidebar";
export { Side, SideHead, SideItem, SearchBox, type SearchBoxProps, MoreBtn, afterDrag } from "./components/listing";
export { Panes, Pane, Swap, Morph, FlowList, Roll, Collapse, usePaneOn, useDir, useSlider, sliderStyle, stagger, curve, FLOW_MS, SWAP_OUT_MS } from "./components/motion";
export { HoverStyleProvider, useHoverStyle, hoverInk, hoverAccent, type HoverStyle } from "./lib/hoverStyle";
export { useModalKeys } from "./hooks/useModalKeys";

// 页内切换、页标题、面板、评论、分步引导、提示、报错、环形图、可拖动的浮动按钮
export { PageTitle, TitleHost, TitleHostProvider, type TitleProps } from "./components/TitleSlot";
export { SidePanel, PanelToggle, useSidePanel, type PanelState } from "./components/SidePanel";
export { Comments, type CommentItem, type Verdict } from "./components/Comments";
export { Avatar } from "./components/Avatar";
export { Wizard, WizardPill, type WizardStep, type WizardNotice } from "./components/Wizard";
export { Nudge } from "./components/Nudge";
export { ErrorNote, ErrorDialog, splitErrorText } from "./components/ErrorNote";
export type { ErrorNoteAction, ErrorNoteContent, ErrorDetail, ErrorDialogProps } from "./components/ErrorNote";
export { Ring, type RingSegment } from "./components/Ring";
export { useSnapDrag, type SnapPos } from "./lib/snapDrag";

// 快捷键、鼠标侧键、分步进度、勾选清单
export { HotkeyInput } from "./components/HotkeyInput";
export { comboFromEvent, comboLabel, typingInto } from "./lib/hotkeys";
export { useMouseNav } from "./lib/mouseNav";
export { Outline, type OutlineItem, type OutlineProps } from "./components/Outline";
export { StepBar } from "./components/StepBar";
export { PickList, type PickItem } from "./components/PickList";

export { Warn } from "./components/ui";
export { PopupSelect, TOOL_BOX, type SelectOption } from "./components/PopupSelect";
export { MenuPopup, type PopupMenuItem, type PopupMenuCloseReason } from "./components/MenuPopup";
export { placePopup, type PopupAnchor, type PopupBox } from "./lib/popupPos";
export { ModalLayer, Leave, LeavingContext, useLeaving } from "./components/overlay";
export { Curtain, FADE_OUT_MS } from "./components/motion";
export type { MotionOptions } from "./components/motion";
export { lookup, interpolate, translate } from "./i18n/dict";

export { ComposerInput, type ComposerInputProps } from "./components/ComposerInput";
export { ChatComposer, type ChatComposerProps } from "./components/ChatComposer";
export { ChatState, type ChatStateProps } from "./components/ChatState";
export { AlertMark, type AlertMarkProps } from "./components/AlertMark";
export { useMorphState, useLeavingValue } from "./hooks/useMorphState";
export {
  Workbench, WorkbenchItem, WorkbenchDetail,
  type WorkbenchProps, type WorkbenchItemProps, type WorkbenchDetailProps,
} from "./components/Workbench";
export { ImageCropDialog, type CropRatio, type ImageCropDialogProps } from "./components/ImageCropDialog";
export { ResourceDownloadRow, type ResourceDownloadRowProps } from "./components/ResourceDownloadRow";
export { DownloadList, type DownloadListItem, type DownloadListProps, type DownloadListStatus } from "./components/DownloadList";
export { CatalogCover } from "./components/CatalogCover";
export { ThumbImage } from "./components/ThumbImage";
export { CoverPlaceholder } from "./components/CoverPlaceholder";
export { ART_COUNT, artOf, artInitial } from "./lib/art";
export { languageName } from "./lib/languageName";
export { THUMB_PX, useThumb, loadThumb, peekThumb, forgetThumb, thumbSupported } from "./lib/thumb";
export { TransferProgress } from "./components/TransferProgress";
export {
  ProgressOrb,
  DockableModal,
  type ProgressOrbProps,
  type DockableModalProps,
  type OrbAttention,
} from "./components/DownloadOrb";

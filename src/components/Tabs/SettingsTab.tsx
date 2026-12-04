import React, { useState, useEffect, useRef } from 'react';
import { Settings as SettingsIcon, Palette, Image as ImageIcon, Layout, Check, Trash2, Globe, Compass, Download, RotateCcw, Type, ChevronDown, CloudSun, Cloud, UploadCloud, DownloadCloud, User as UserIcon, X, Info, PanelLeft, PanelLeftClose, ShieldCheck } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useAuth } from '../../contexts/AuthContext';
import { getAuthStrings, formatAuthError } from '../../data/authTranslations';
import ThemesTab from './ThemesTab';
import WallpapersTab from './WallpapersTab';
import TextTab from './TextTab';
import BrowserTab from './BrowserTab';
import DownloadAppTab from './DownloadAppTab';
import WeatherSettingsTab from './WeatherSettingsTab';
import { motion, AnimatePresence } from 'motion/react';
import ConfirmModal from '../ConfirmModal';
import { t, LANGUAGE_OPTIONS } from '../../i18n';
import defaultWallpapersData from '../../data/wallpapers.json';
import {
  getAllUserWallpapers,
  preloadWallpaperThumbnails,
  replaceAllUserWallpapers,
} from '../../services/wallpaperStorage';
import {
  clearWorkspaceDurableStorage,
  readWorkspaceSnapshotForExport,
  saveWorkspaceBatch,
  WorkspaceStorageKey,
} from '../../services/workspaceStorage';
import { sanitizeBackupImportPayload } from '../../utils/backupSanitizer';

export interface SettingsTabProps {
  currentTheme: string;
  setTheme: (theme: string) => void;
  isDarkMode: boolean;
  customWallpapers: any[];
  setCustomWallpapers: (wallpapers: any[]) => void;
  language: string;
  setLanguage: (lang: string) => void;
  cardBgMode: 'white' | 'dark' | 'dark-glass';
  setCardBgMode: (mode: 'white' | 'dark' | 'dark-glass') => void;
  textColor?: string;
  setTextColor?: (color: string) => void;
  initialTab?: 'general' | 'color' | 'wallpaper' | 'text' | 'browser' | 'download' | 'weather' | 'about';
}

const SETTINGS_T: Record<string, Record<string, string>> = {
  English: {
    title: "SETTING",
    generalSettings: "General Setting",
    managePreferences: "Manage basic preferences",
    customBoardName: "Custom Board Name",
    boardNameDesc: "This name will be displayed as an elegant brand signature on the home page. Defaults to a time-based greeting (Good Morning / Good Afternoon / Good Evening).",
    defaultPlaceholder: "Default: ",
    save: "Save",
    saved: "Saved",
    languageSelection: "Language Selection",
    langDesc: "Choose your preferred language for the widgets and controls.",
    cardStyle: "Card Background Style",
    cardDesc: "Choose between Light (white), Dark (black), or Glass (frosted glass) webcard background styles.",
    whiteBg: "Light",
    darkBg: "Dark",
    darkGlass: "Glass",
    dataBackup: "Data Backup & Restore Point",
    dataDesc: "Export your manually entered data—Bookmarks, Calendar (events & reminders), To-Do items, Notes, and Settings (including Wallpapers)—into a JSON restore point file, or import a backup to restore everything.",
    exportBackup: "Export Backup (Create Restore Point)",
    importBackup: "Import Backup (Restore to Point)",
    resetTitle: "Reset to Default",
    resetDesc: "Reset the entire dashboard back to its original factory settings. This will permanently delete all your custom themes, wallpapers, bookmarks, tasks, and notes!",
    resetButton: "Reset & Clear All Data",
    aboutTitle: "About Us",
    aboutDesc: "Discover our story",
    aboutWelcome: "Welcome to GeekTabs",
    aboutText1: "GeekTabs was built with a simple mission: to transform the mundane \"new tab\" page into a beautiful, personalized, and highly functional dashboard. We believe that your digital environment deeply impacts your productivity and creativity.",
    aboutText2: "With a focus on clean design, thoughtful features, and extensive customization, GeekTabs sits right at the start of your journey across the web. Whether you need a daily dose of inspiration, a place to organize your tasks, or simply an elegant clock to keep you grounded, we've got you covered.",
    supportContact: "Support & Contact",
    restoreSuccess: "Backup restored successfully! The page will now reload.",
    invalidBackup: "Invalid backup file.",
    failParse: "Failed to parse backup file.",
    modalTitle: "Reset All Data?",
    modalMessage: "This action is irreversible. This will permanently delete all of your custom settings, Bookmarks, To-Do lists, and Notes. The page will reload after reset.",
    modalConfirm: "Confirm Reset",
    modalCancel: "Cancel"
  },
  Chinese: {
    title: "系统设置",
    generalSettings: "通用设置",
    managePreferences: "管理您的基础偏好设置",
    customBoardName: "自定义主页板名",
    boardNameDesc: "此名字将作为精美的品牌签名显示在首页。默认将显示随时间变化的问候语（早上好 / 下午好 / 晚上好）。",
    defaultPlaceholder: "默认值：",
    save: "保存",
    saved: "已保存",
    languageSelection: "语言选择",
    langDesc: "为所有小组件和控制面板选择您的偏好语言。",
    cardStyle: "卡片背景样式",
    cardDesc: "在浅色（白色卡片）、深色（黑色卡片）与玻璃（磨砂玻璃卡片）之间进行选择。",
    whiteBg: "浅色 (Light)",
    darkBg: "深色 (Dark)",
    darkGlass: "玻璃 (Glass)",
    dataBackup: "数据备份与还原 (还原点)",
    dataDesc: "导出您所有的书签、待办事项和笔记数据，或导入之前备份的 JSON 文件以恢复至此前的状态。",
    exportBackup: "导出备份 (创建还原点)",
    importBackup: "导入备份 (恢复至该点)",
    resetTitle: "恢复默认设置",
    resetDesc: "重置整个网站到原始默认设置。您的所有个性化设置、书签、待办事项和笔记数据都将被永久删除！",
    resetButton: "重置并清除所有数据",
    aboutTitle: "关于我们",
    aboutDesc: "探索我们的故事",
    aboutWelcome: "欢迎来到 GeekTabs",
    aboutText1: "GeekTabs 秉承着一个简单的使命而创建：将平淡无奇的“新标签页”转变为精美、个性化且功能强大的仪表盘。我们深信数码环境会深深影响您的工作效率与创造力。",
    aboutText2: "专注于简约设计、周到功能和深度自定义，GeekTabs 伴您开启每一次网络之旅。无论您是需要每日灵感，还是组织任务，抑或是优雅的时间显示，我们都能满足您的期待。",
    supportContact: "支持与联系",
    restoreSuccess: "备份恢复成功！网页即将刷新。",
    invalidBackup: "无效的备份文件。",
    failParse: "解析备份文件失败。",
    modalTitle: "确认重置所有数据？",
    modalMessage: "此操作是不可逆的。这将永久删除您的所有自定义设置、书签（Bookmarks）、待办事项（To-Do）以及笔记（Notes）。重置后页面将重新加载。",
    modalConfirm: "确认重置",
    modalCancel: "取消"
  },
  'Chinese Traditional': {
    title: "系統設定",
    generalSettings: "一般設定",
    managePreferences: "管理您的基礎偏好設定",
    customBoardName: "自訂首頁看板名稱",
    boardNameDesc: "此名稱將作為精美的品牌簽名顯示在首頁。預設將顯示隨時間變化的問候語（早安 / 午安 / 晚安）。",
    defaultPlaceholder: "預設值：",
    save: "儲存",
    saved: "已儲存",
    languageSelection: "語言選擇",
    langDesc: "為所有小工具和控制面板選擇您的偏好語言。",
    cardStyle: "卡片背景樣式",
    cardDesc: "在淺色（白色卡片）、深色（黑色卡片）與玻璃（霧面玻璃卡片）之間進行選擇。",
    whiteBg: "淺色 (Light)",
    darkBg: "深色 (Dark)",
    darkGlass: "玻璃 (Glass)",
    dataBackup: "資料備份與還原（還原點）",
    dataDesc: "匯出您所有的書籤、待辦事項和筆記資料，或匯入先前備份的 JSON 檔案以還原至當時的狀態。",
    exportBackup: "匯出備份（建立還原點）",
    importBackup: "匯入備份（還原至該點）",
    resetTitle: "恢復預設設定",
    resetDesc: "重置整個網站至原始預設設定。您的所有個人化設定、書籤、待辦事項和筆記資料都將被永久刪除！",
    resetButton: "重置並清除所有資料",
    aboutTitle: "關於我們",
    aboutDesc: "探索我們的故事",
    aboutWelcome: "歡迎來到 GeekTabs",
    aboutText1: "GeekTabs 秉持著一個簡單的使命而建立：將平淡無奇的「新分頁」轉變為精美、個人化且功能強大的儀表板。我們深信數位環境會深深影響您的工作效率與創造力。",
    aboutText2: "專注於簡約設計、貼心功能與深度自訂，GeekTabs 伴您開啟每一次網路之旅。無論您需要每日靈感、組織任務，還是優雅的時間顯示，我們都能滿足您的期待。",
    supportContact: "支援與聯絡",
    restoreSuccess: "備份還原成功！網頁即將重新整理。",
    invalidBackup: "無效的備份檔案。",
    failParse: "解析備份檔案失敗。",
    modalTitle: "確認重置所有資料？",
    modalMessage: "此操作無法復原。這將永久刪除您的所有自訂設定、書籤（Bookmarks）、待辦事項（To-Do）以及筆記（Notes）。重置後頁面將重新載入。",
    modalConfirm: "確認重置",
    modalCancel: "取消"
  },
  Spanish: {
    title: "CONFIGURACIÓN",
    generalSettings: "Ajustes Generales",
    managePreferences: "Gestionar preferencias básicas",
    customBoardName: "Nombre de Tablero Personalizado",
    boardNameDesc: "Este nombre se mostrará como una firma de marca elegante en la página de inicio. Por defecto, muestra un saludo según la hora (Buenos Días / Buenas Tardes / Buenas Noches).",
    defaultPlaceholder: "Por defecto: ",
    save: "Guardar",
    saved: "Guardado",
    languageSelection: "Selección de Idioma",
    langDesc: "Elige tu idioma preferido para los widgets y controles.",
    cardStyle: "Estilo de Fondo de Tarjeta",
    cardDesc: "Elige entre tarjetas Claro (blanco), Oscuro (negro) o Cristal (vidrio esmerilado).",
    whiteBg: "Claro",
    darkBg: "Oscuro",
    darkGlass: "Cristal",
    dataBackup: "Copia de Seguridad y Restauración",
    dataDesc: "Exporta tus marcadores, tareas y notas a un archivo JSON, o importa una copia de seguridad para restaurar tus datos por completo.",
    exportBackup: "Exportar Copia (Crear Punto de Restauración)",
    importBackup: "Importar Copia (Restaurar a este Punto)",
    resetTitle: "Restablecer por Defecto",
    resetDesc: "Restablece todo el tablero a su estado de fábrica original. ¡Esto eliminará permanentemente todos tus temas, fondos, marcadores, tareas y notas!",
    resetButton: "Restablecer y Limpiar Todos los Datos",
    aboutTitle: "Sobre Nosotros",
    aboutDesc: "Descubre nuestra historia",
    aboutWelcome: "Bienvenido a GeekTabs",
    aboutText1: "GeekTabs fue creado con una misión sencilla: transformar la aburrida página de \"nueva pestaña\" en un panel hermoso, personalizado y altamente funcional. Creemos que tu entorno digital influye profundamente en tu productividad y creatividad.",
    aboutText2: "Con un enfoque en el diseño limpio, características pensadas y una amplia personalización, GeekTabs se sitúa al inicio de tu viaje por la web. Ya sea que necesites inspiración diaria, organizar tus tareas o simplemente un reloj elegante para mantenerte enfocado, te tenemos cubierto.",
    supportContact: "Soporte y Contacto",
    restoreSuccess: "¡Copia de seguridad restaurada con éxito! La página se recargará ahora.",
    invalidBackup: "Archivo de copia de seguridad no válido.",
    failParse: "Error al analizar el archivo de copia de seguridad.",
    modalTitle: "¿Restablecer todos los datos?",
    modalMessage: "Esta acción es irreversible. Esto eliminará permanentemente todos sus ajustes personalizados, marcadores, tareas y notas. La página se recargará después de restablecer.",
    modalConfirm: "Confirmar",
    modalCancel: "Cancelar"
  },
  French: {
    title: "PARAMÈTRES",
    generalSettings: "Paramètres Généraux",
    managePreferences: "Gérer les préférences de base",
    customBoardName: "Nom de Tableau Personnalisé",
    boardNameDesc: "Ce nom s'affichera comme une signature de marque élégante sur la page d'accueil. Par défaut, un message d'accueil lié à l'heure (Bonjour / Bon Après-midi / Bonsoir).",
    defaultPlaceholder: "Par défaut : ",
    save: "Enregistrer",
    saved: "Enregistré",
    languageSelection: "Sélection de la Langue",
    langDesc: "Choisissez votre langue préférée pour les widgets et contrôles.",
    cardStyle: "Style de Fond de Carte",
    cardDesc: "Choisissez entre Clair (blanc), Sombre (noir) ou Verre (verre dépoli).",
    whiteBg: "Clair",
    darkBg: "Sombre",
    darkGlass: "Verre",
    dataBackup: "Sauvegarde et Restauration",
    dataDesc: "Exportez vos signets, tâches et notes dans un fichier JSON, ou importez une sauvegarde enregistrée pour restaurer complètement vos données.",
    exportBackup: "Exporter la Sauvegarde (Créer Point de Restauration)",
    importBackup: "Importer la Sauvegarde (Restaurer au Point)",
    resetTitle: "Réinitialiser par Défaut",
    resetDesc: "Réinitialisez l'ensemble du tableau de bord à ses paramètres d'usine d'origine. Cela supprimera définitivement tous vos thèmes, fonds d'écran, signets, tâches et notes !",
    resetButton: "Réinitialiser et Effacer Toutes les Données",
    aboutTitle: "À Propos de Nous",
    aboutDesc: "Découvrez notre histoire",
    aboutWelcome: "Bienvenue sur GeekTabs",
    aboutText1: "GeekTabs a été conçu avec une mission simple : transformer la page de \"nouvel onglet\" banale en un tableau de bord magnifique, personnalisé et hautement fonctionnel. Nous pensons que votre environnement numérique influence profondément votre productivité et votre créativité.",
    aboutText2: "Mettant l'accent sur un design épuré, des fonctionnalités réfléchies et une personnalisation poussée, GeekTabs se place au tout début de votre voyage sur le Web. Que vous ayez besoin d'inspiration quotidienne, d'un espace pour organiser vos tâches ou simplement d'une horloge élégante pour garder les pieds sur terre, nous avons ce qu'il vous faut.",
    supportContact: "Support & Contact",
    restoreSuccess: "Sauvegarde restaurée avec succès ! La page va maintenant se recharger.",
    invalidBackup: "Fichier de sauvegarde invalide.",
    failParse: "Échec de l'analyse du fichier de sauvegarde.",
    modalTitle: "Réinitialiser toutes les données ?",
    modalMessage: "Cette action est irréversible. Cela supprimera définitivement tous vos paramètres personnalisés, vos signets, vos tâches et vos notes. La page se rechargera après la réinitialisation.",
    modalConfirm: "Confirmer",
    modalCancel: "Annuler"
  },
  German: {
    title: "EINSTELLUNGEN",
    generalSettings: "Allgemeine Einstellungen",
    managePreferences: "Grundlegende Einstellungen verwalten",
    customBoardName: "Benutzerdefinierter Boardname",
    boardNameDesc: "Dieser Name wird als elegante Signatur auf der Startseite angezeigt. Standardmäßig wird eine zeitabhängige Begrüßung verwendet (Guten Morgen / Guten Tag / Guten Abend).",
    defaultPlaceholder: "Standard: ",
    save: "Speichern",
    saved: "Gespeichert",
    languageSelection: "Sprachauswahl",
    langDesc: "Wählen Sie Ihre bevorzugte Sprache für Widgets und Steuerelemente.",
    cardStyle: "Karten-Hintergrundstil",
    cardDesc: "Wählen Sie zwischen Hell (Weiß), Dunkel (Schwarz) oder Glas (Milchglas).",
    whiteBg: "Hell",
    darkBg: "Dunkel",
    darkGlass: "Glas",
    dataBackup: "Datensicherung & Wiederherstellung",
    dataDesc: "Exportieren Sie Ihre Lesezeichen, Aufgaben und Notizen in eine JSON-Datei oder importieren Sie ein zuvor gespeichertes Backup, um Ihre Daten vollständig wiederherzustellen.",
    exportBackup: "Backup exportieren (Wiederherstellungspunkt erstellen)",
    importBackup: "Backup importieren (Auf Punkt wiederherstellen)",
    resetTitle: "Auf Standard zurücksetzen",
    resetDesc: "Setzen Sie das gesamte Dashboard auf die ursprünglichen Werkseinstellungen zurück. Dadurch werden alle Ihre benutzerdefinierten Designs, Hintergründe, Lesezeichen, Aufgaben und Notizen dauerhaft gelöscht!",
    resetButton: "Zurücksetzen & alle Daten löschen",
    aboutTitle: "Über Uns",
    aboutDesc: "Entdecken Sie unsere Geschichte",
    aboutWelcome: "Willkommen bei GeekTabs",
    aboutText1: "GeekTabs wurde mit einer einfachen Mission entwickelt: Die alltägliche \"Neue Registerkarte\"-Seite in ein schönes, personalisiertes und hochfunktionales Dashboard zu verwandeln. Wir glauben, dass Ihre digitale Umgebung Ihre Produktivität und Kreativität stark beeinflusst.",
    aboutText2: "Mit Fokus auf klares Design, durchdachte Funktionen und umfassende Anpassungsmöglichkeiten steht GeekTabs direkt am Anfang Ihrer Reise durchs Web. Egal, ob Sie tägliche Inspiration benötigen, Ihre Aufgaben organisieren möchten oder einfach nur eine elegante Uhr suchen – wir haben die passende Lösung.",
    supportContact: "Support & Kontakt",
    restoreSuccess: "Backup erfolgreich wiederhergestellt! Die Seite wird nun neu geladen.",
    invalidBackup: "Ungültige Backup-Datei.",
    failParse: "Fehler beim Parsen der Backup-Datei.",
    modalTitle: "Alle Daten zurücksetzen?",
    modalMessage: "Diese Aktion kann nicht rückgängig gemacht werden. Dadurch werden alle Ihre benutzerdefinierten Einstellungen, Lesezeichen, Aufgaben und Notizen dauerhaft gelöscht. Die Seite wird nach dem Zurücksetzen neu geladen.",
    modalConfirm: "Bestätigen",
    modalCancel: "Abbrechen"
  },
  Japanese: {
    title: "設定",
    generalSettings: "一般設定",
    managePreferences: "基本的な設定を管理",
    customBoardName: "カスタムボード名",
    boardNameDesc: "この名前は、ホームページ上にエレガントなブランド署名として表示されます。デフォルトは時間帯に応じた挨拶です（おはようございます / こんにちは / こんばんは）。",
    defaultPlaceholder: "デフォルト: ",
    save: "保存",
    saved: "保存されました",
    languageSelection: "言語選択",
    langDesc: "ウィジェットとコントロールに適用するお好みの言語を選択してください。",
    cardStyle: "カード背景スタイル",
    cardDesc: "ライト（白）、ダーク（黒）、またはグラス（すりガラス）スタイルを選択します。",
    whiteBg: "ライト",
    darkBg: "ダーク",
    darkGlass: "グラス",
    dataBackup: "データのバックアップと復元（復元ポイント）",
    dataDesc: "すべてのブックマーク、やることリスト、メモデータをエクスポートするか、以前に保存したJSONバックアップファイルをインポートして元の状態に復元します。",
    exportBackup: "バックアップをエクスポート (復元ポイント作成)",
    importBackup: "バックアップをインポート (ポイントに復元)",
    resetTitle: "デフォルトにリセット",
    resetDesc: "ダッシュボード全体を初期状態にリセットします。カスタムテーマ、壁紙、ブックマーク、タスク、メモデータがすべて永久に削除されます！",
    resetButton: "リセットしてすべてのデータを消去",
    aboutTitle: "私たちについて",
    aboutDesc: "私たちのストーリー",
    aboutWelcome: "GeekTabsへようこそ",
    aboutText1: "GeekTabsは、ありふれた「新しいタブ」ページを美しく、パーソナライズされ、非常に機能的なダッシュボードに変換するというシンプルな使命のもとに構築されました。私たちは、デジタルの環境がお客様の生産性や創造性に深く影響を及ぼすと信じています。",
    aboutText2: "クリーンなデザイン、気の利いた機能、そして豊富なカスタマイズ性に重点を置いたGeekTabsは、ウェブを巡る旅のスタート地点に位置しています。毎日のインスピレーションが必要なときも、タスクを整理したいときも、あるいは心を落ち着かせるエレガントな時計が必要なときも、私たちがサポートします。",
    supportContact: "サポート＆お問い合わせ",
    restoreSuccess: "バックアップが正常に復元されました！ページを再読み込みします。",
    invalidBackup: "無効なバックアップファイルです。",
    failParse: "バックアップファイルの解析に失敗しました。",
    modalTitle: "すべてのデータをリセットしますか？",
    modalMessage: "この操作は取り消せません。カスタム設定、ブックマーク、やることリスト、メモがすべて永久に削除されます。リセット後にページが再読み込みされます。",
    modalConfirm: "リセットする",
    modalCancel: "キャンセル"
  },
  Korean: {
    title: "설정",
    generalSettings: "일반 설정",
    managePreferences: "기본 환경 설정 관리",
    customBoardName: "사용자 지정 보드 이름",
    boardNameDesc: "이 이름은 홈 페이지에 우아한 브랜드 서명으로 표시됩니다. 기본값은 시간대별 인사말입니다 (좋은 아침 / 좋은 오후 / 좋은 저녁).",
    defaultPlaceholder: "기본값: ",
    save: "저장",
    saved: "저장됨",
    languageSelection: "언어 선택",
    langDesc: "위젯 및 제어판에 사용할 선호 언어를 선택하세요.",
    cardStyle: "카드 배경 스타일",
    cardDesc: "라이트(화이트), 다크(블랙), 글래스(프로스트 유리) 스타일 중 선택하세요.",
    whiteBg: "라이트",
    darkBg: "다크",
    darkGlass: "글래스",
    dataBackup: "데이터 백업 및 복원 (복원 지점)",
    dataDesc: "북마크, 할 일 목록, 메모 데이터를 JSON 파일로 내보내거나, 이전에 저장한 백업 파일을 가져와 완전히 복원하세요.",
    exportBackup: "백업 내보내기 (복원 지점 생성)",
    importBackup: "백업 가져오기 (지점으로 복원)",
    resetTitle: "기본값으로 초기화",
    resetDesc: "대시보드 전체를 공장 초기 상태로 되돌립니다. 사용자 지정 테마, 배경화면, 북마크, 할 일 및 메모가 모두 영구적으로 삭제됩니다!",
    resetButton: "초기화 및 모든 데이터 지우기",
    aboutTitle: "소개",
    aboutDesc: "우리의 이야기",
    aboutWelcome: "GeekTabs에 오신 것을 환영합니다",
    aboutText1: "GeekTabs는 평범한 '새 탭' 페이지를 아름답고 개성 넘치며 기능적인 대시보드로 탈바꿈시키겠다는 단순한 목표로 제작되었습니다.",
    aboutText2: "깔끔한 디자인과 정성 어린 기능, 폭넓은 커스터마이징을 통해 웹 여정의 시작을 함께합니다.",
    supportContact: "지원 및 문의",
    restoreSuccess: "백업이 성공적으로 복원되었습니다! 페이지가 새로고침됩니다.",
    invalidBackup: "유효하지 않은 백업 파일입니다.",
    failParse: "백업 파일 파싱에 실패했습니다.",
    modalTitle: "모든 데이터를 초기화하시겠습니까?",
    modalMessage: "이 작업은 되돌릴 수 없습니다. 모든 사용자 지정 설정, 북마크, 할 일 목록 및 메모가 영구적으로 삭제됩니다.",
    modalConfirm: "초기화 확인",
    modalCancel: "취소"
  },
  Italian: {
    title: "IMPOSTAZIONI",
    generalSettings: "Impostazioni Generali",
    managePreferences: "Gestisci preferenze di base",
    customBoardName: "Nome Bacheca Personalizzato",
    boardNameDesc: "Questo nome verrà mostrato come firma elegante sulla home page.",
    defaultPlaceholder: "Predefinito: ",
    save: "Salva",
    saved: "Salvato",
    languageSelection: "Selezione Lingua",
    langDesc: "Scegli la lingua preferita per widget e controlli.",
    cardStyle: "Stile Sfondo Scheda",
    cardDesc: "Scegli tra Chiaro (bianco), Scuro (nero) o Vetro (vetro satinato).",
    whiteBg: "Chiaro",
    darkBg: "Scuro",
    darkGlass: "Vetro",
    dataBackup: "Backup e Ripristino Dati",
    dataDesc: "Esporta o importa i tuoi dati in un file JSON.",
    exportBackup: "Esporta Backup",
    importBackup: "Importa Backup",
    resetTitle: "Ripristina Predefiniti",
    resetDesc: "Ripristina tutte le impostazioni originali di fabbrica.",
    resetButton: "Ripristina e Cancella Dati",
    aboutTitle: "Chi Siamo",
    aboutDesc: "Scopri la nostra storia",
    aboutWelcome: "Benvenuti su GeekTabs",
    aboutText1: "GeekTabs è stato creato per trasformare la nuova scheda in una bacheca moderna e funzionale.",
    aboutText2: "Design pulito e ampia personalizzazione.",
    supportContact: "Supporto e Contatti",
    restoreSuccess: "Backup ripristinato con successo! La pagina verrà ricaricata.",
    invalidBackup: "File di backup non valido.",
    failParse: "Impossibile analizzare il file di backup.",
    modalTitle: "Ripristinare tutti i dati?",
    modalMessage: "Questa operazione è irreversibile.",
    modalConfirm: "Conferma Ripristino",
    modalCancel: "Annulla"
  },
  Russian: {
    title: "НАСТРОЙКИ",
    generalSettings: "Основные настройки",
    managePreferences: "Управление основными параметрами",
    customBoardName: "Название панели",
    boardNameDesc: "Это имя будет отображаться в качестве элегантной подписи на главной странице.",
    defaultPlaceholder: "По умолчанию: ",
    save: "Сохранить",
    saved: "Сохранено",
    languageSelection: "Выбор языка",
    langDesc: "Выберите предпочитаемый язык интерфейса.",
    cardStyle: "Стиль фона карточек",
    cardDesc: "Выберите стиль карточек: Светлая (белый), Тёмная (чёрный) или Стекло (матовое стекло).",
    whiteBg: "Светлая",
    darkBg: "Тёмная",
    darkGlass: "Стекло",
    dataBackup: "Резервное копирование и восстановление",
    dataDesc: "Экспортируйте или импортируйте данные в формате JSON.",
    exportBackup: "Экспорт резервной копии",
    importBackup: "Импорт резервной копии",
    resetTitle: "Сброс к настройкам по умолчанию",
    resetDesc: "Сбросить всю панель к исходным заводским настройкам.",
    resetButton: "Сбросить и удалить данные",
    aboutTitle: "О нас",
    aboutDesc: "Узнайте нашу историю",
    aboutWelcome: "Добро пожаловать в GeekTabs",
    aboutText1: "GeekTabs создан для превращения страницы новой вкладки в стильную и полезную панель.",
    aboutText2: "Лаконичный дизайн и гибкие настройки.",
    supportContact: "Поддержка и контакты",
    restoreSuccess: "Резервная копия успешно восстановлена!",
    invalidBackup: "Неверный файл резервной копии.",
    failParse: "Ошибка при чтении файла.",
    modalTitle: "Сбросить все данные?",
    modalMessage: "Это действие необратимо.",
    modalConfirm: "Подтвердить сброс",
    modalCancel: "Отмена"
  },
  Luxembourgish: {
    title: "Astellunge",
    generalSettings: "Allgemeng Astellungen",
    managePreferences: "Basispreferenzen verwalten",
    customBoardName: "Benotzerdefinéierten Numm",
    boardNameDesc: "Dësen Numm gëtt op der Haaptsäit ugewisen.",
    defaultPlaceholder: "Standard: ",
    save: "Späicheren",
    saved: "Gespäichert",
    languageSelection: "Sproochauswiel",
    langDesc: "Wielt Är Sprooch fir Widgets a Kontrollen.",
    cardStyle: "Kaarte-Hannergrondstil",
    cardDesc: "Wielt tëscht Hell (wäiss), Däischter (schwaarz) oder Glas.",
    whiteBg: "Hell",
    darkBg: "Däischter",
    darkGlass: "Glas",
    dataBackup: "Datesécherung & Erhuelung",
    dataDesc: "Exportéiert oder importéiert Är Donnéeën an eng JSON Datei.",
    exportBackup: "Backup exportéieren",
    importBackup: "Backup importéieren",
    resetTitle: "Op Standard zrécksetzen",
    resetDesc: "Setzt de ganzen Dashboard op d'Fabrécksastellungen zréck.",
    resetButton: "Zrécksetzen & Daten läschen",
    aboutTitle: "Iwwer eis",
    aboutDesc: "Entdeckt eis Geschicht",
    aboutWelcome: "Wëllkomm bei GeekTabs",
    aboutText1: "GeekTabs mécht Ären neien Tab zu engem schéinen an nëtzlechen Dashboard.",
    aboutText2: "Kloert Design a flexibel Funktiounen.",
    supportContact: "Support & Kontakt",
    restoreSuccess: "Backup erfollegräich hiergestallt!",
    invalidBackup: "Ongëlteg Backup-Datei.",
    failParse: "Feeler beim Liesen vun der Datei.",
    modalTitle: "All Donnéeën zrécksetzen?",
    modalMessage: "Dës Aktioun kann net réckgängeg gemaach ginn.",
    modalConfirm: "Bestätegen",
    modalCancel: "Ofbriechen"
  },
  Dutch: {
    title: "INSTELLINGEN",
    generalSettings: "Algemene Instellingen",
    managePreferences: "Basisvoorkeuren beheren",
    customBoardName: "Aangepaste Bordnaam",
    boardNameDesc: "Deze naam wordt weergegeven als handtekening op de startpagina. Standaard wordt een begroeting op basis van het tijdstip getoond.",
    defaultPlaceholder: "Standaard: ",
    save: "Opslaan",
    saved: "Opgeslagen",
    languageSelection: "Taalselectie",
    langDesc: "Kies je voorkeurstaal voor widgets en bedieningselementen.",
    cardStyle: "Kaartachtergrondstijl",
    cardDesc: "Kies tussen Licht (wit), Donker (zwart) of Glas (matglas) kaartstijlen.",
    whiteBg: "Licht",
    darkBg: "Donker",
    darkGlass: "Glas",
    dataBackup: "Gegevensback-up & Herstelpunt",
    dataDesc: "Exporteer je bladwijzers, taken en notities naar een JSON-bestand of importeer een eerdere back-up.",
    exportBackup: "Back-up Exporteren (Herstelpunt Maken)",
    importBackup: "Back-up Importeren (Herstellen)",
    resetTitle: "Standaardinstellingen Herstellen",
    resetDesc: "Zet het hele dashboard terug naar de fabrieksinstellingen. Dit verwijdert permanent al je thema's, achtergronden, bladwijzers, taken en notities!",
    resetButton: "Resetten & Alle Gegevens Wissen",
    aboutTitle: "Over Ons",
    aboutDesc: "Ontdek ons verhaal",
    aboutWelcome: "Welkom bij GeekTabs",
    aboutText1: "GeekTabs is gebouwd met een simpele missie: de standaard nieuwe tabbladpagina omtoveren tot een prachtig, gepersonaliseerd en productief dashboard.",
    aboutText2: "Met focus op strak design, doordachte functies en uitgebreide aanpassingen vormt GeekTabs het ideale startpunt op het web.",
    supportContact: "Ondersteuning & Contact",
    restoreSuccess: "Back-up succesvol hersteld! De pagina wordt nu opnieuw geladen.",
    invalidBackup: "Ongeldig back-upbestand.",
    failParse: "Fout bij het lezen van het back-upbestand.",
    modalTitle: "Alle gegevens resetten?",
    modalMessage: "Deze actie is onomkeerbaar en verwijdert al je aangepaste instellingen, bladwijzers, taken en notities.",
    modalConfirm: "Reset Bevestigen",
    modalCancel: "Annuleren"
  },
  Swedish: {
    title: "INSTÄLLNINGAR",
    generalSettings: "Allmänna Inställningar",
    managePreferences: "Hantera grundläggande inställningar",
    customBoardName: "Anpassat Panelnamn",
    boardNameDesc: "Detta namn visas som en stilren signatur på startsidan. Som standard visas en hälsning efter tid på dygnet.",
    defaultPlaceholder: "Standard: ",
    save: "Spara",
    saved: "Sparad",
    languageSelection: "Språkval",
    langDesc: "Välj ditt föredragna språk för widgets och kontroller.",
    cardStyle: "Kortens Bakgrundsstil",
    cardDesc: "Välj mellan Ljus (vit), Mörk (svart) eller Glas (frostat glas) för webbkorten.",
    whiteBg: "Ljus",
    darkBg: "Mörk",
    darkGlass: "Glas",
    dataBackup: "Säkerhetskopiering & Återställning",
    dataDesc: "Exportera dina bokmärken, uppgifter och anteckningar till en JSON-fil, eller importera en tidigare säkerhetskopia.",
    exportBackup: "Exportera Backup (Skapa Återställningspunkt)",
    importBackup: "Importera Backup (Återställ)",
    resetTitle: "Återställ till Standard",
    resetDesc: "Återställ hela kontrollpanelen till fabriksinställningarna. Detta raderar permanent alla teman, bakgrunder, bokmärken, uppgifter och anteckningar!",
    resetButton: "Återställ & Rensa All Data",
    aboutTitle: "Om Oss",
    aboutDesc: "Upptäck vår historia",
    aboutWelcome: "Välkommen till GeekTabs",
    aboutText1: "GeekTabs skapades med ett enkelt mål: att förvandla den vanliga fliksidan till en vacker, personlig och funktionell startsida.",
    aboutText2: "Med fokus på ren design, smarta funktioner och bred anpassning är GeekTabs din naturliga startpunkt på webben.",
    supportContact: "Support & Kontakt",
    restoreSuccess: "Säkerhetskopian återställdes! Sidan laddas nu om.",
    invalidBackup: "Ogiltig säkerhetskopia.",
    failParse: "Kunde inte läsa säkerhetskopian.",
    modalTitle: "Återställa all data?",
    modalMessage: "Denna åtgärd kan inte ångras och raderar permanent alla inställningar, bokmärken, uppgifter och anteckningar.",
    modalConfirm: "Bekräfta Återställning",
    modalCancel: "Avbryt"
  },
  Finnish: {
    title: "ASETUKSET",
    generalSettings: "Yleiset Asetukset",
    managePreferences: "Hallitse perusasetuksia",
    customBoardName: "Mukautettu Näkymän Nimi",
    boardNameDesc: "Tämä nimi näytetään etusivulla allekirjoituksena. Oletuksena näytetään vuorokaudenaikaan sopiva tervehdys.",
    defaultPlaceholder: "Oletus: ",
    save: "Tallenna",
    saved: "Tallennettu",
    languageSelection: "Kielen Valinta",
    langDesc: "Valitse haluamasi kieli vimpaimille ja ohjaimille.",
    cardStyle: "Kortin Taustatyyli",
    cardDesc: "Valitse Vaalea (valkoinen), Tumma (musta) tai Lasi (himmeä lasi) -korttityyli.",
    whiteBg: "Vaalea",
    darkBg: "Tumma",
    darkGlass: "Lasi",
    dataBackup: "Varmuuskopiointi & Palautus",
    dataDesc: "Vie kirjanmerkit, tehtävät ja muistiinpanot JSON-tiedostoon tai palauta tiedot aiemmasta varmuuskopiosta.",
    exportBackup: "Vie Varmuuskopio (Luo Palautuspiste)",
    importBackup: "Tuo Varmuuskopio (Palauta)",
    resetTitle: "Palauta Oletusasetukset",
    resetDesc: "Palauta koko hallintapaneeli alkuperäisiin tehdasasetuksiin. Tämä poistaa pysyvästi kaikki teemat, taustakuvat, kirjanmerkit, tehtävät ja muistiinpanot!",
    resetButton: "Nollaa & Tyhjennä Kaikki Tiedot",
    aboutTitle: "Tietoa Meistä",
    aboutDesc: "Tutustu tarinaamme",
    aboutWelcome: "Tervetuloa GeekTabsiin",
    aboutText1: "GeekTabs luotiin yksinkertaisella tavoitteella: muuttaa tavallinen uuden välilehden sivu kauniiksi, henkilökohtaiseksi ja toimivaksi työtilaksi.",
    aboutText2: "Selkeä muotoilu, harkitut ominaisuudet ja monipuolinen muokattavuus tekevät GeekTabsista täydellisen aloituspisteen verkkoon.",
    supportContact: "Tuki & Yhteystiedot",
    restoreSuccess: "Varmuuskopio palautettu! Sivu ladataan uudelleen.",
    invalidBackup: "Virheellinen varmuuskopiotiedosto.",
    failParse: "Varmuuskopiotiedoston lukeminen epäonnistui.",
    modalTitle: "Nollataanko kaikki tiedot?",
    modalMessage: "Tätä toimintoa ei voi perua. Se poistaa pysyvästi kaikki asetukset, kirjanmerkit, tehtävät ja muistiinpanot.",
    modalConfirm: "Vahvista Nollaus",
    modalCancel: "Peruuta"
  },
  Hindi: {
    title: "सेटिंग्स",
    generalSettings: "सामान्य सेटिंग्स",
    managePreferences: "बुनियादी प्राथमिकताएं प्रबंधित करें",
    customBoardName: "कस्टम बोर्ड नाम",
    boardNameDesc: "यह नाम होम पेज पर एक सुंदर हस्ताक्षर के रूप में दिखाई देगा। डिफ़ॉल्ट रूप से समय के अनुसार अभिवादन दिखाया जाता है।",
    defaultPlaceholder: "डिफ़ॉल्ट: ",
    save: "सहेजें",
    saved: "सहेजा गया",
    languageSelection: "भाषा चयन",
    langDesc: "विजेट और नियंत्रणों के लिए अपनी पसंदीदा भाषा चुनें।",
    cardStyle: "कार्ड बैकग्राउंड स्टाइल",
    cardDesc: "लाइट (सफेद), डार्क (काला) या ग्लास (फ्रॉस्टेड ग्लास) कार्ड स्टाइल चुनें।",
    whiteBg: "लाइट",
    darkBg: "डार्क",
    darkGlass: "ग्लास",
    dataBackup: "डेटा बैकअप और रिस्टोर पॉइंट",
    dataDesc: "अपने बुकमार्क, कार्य सूची और नोट्स को JSON फ़ाइल में एक्सपोर्ट करें या पिछले बैकअप से रिस्टोर करें।",
    exportBackup: "बैकअप एक्सपोर्ट करें (रिस्टोर पॉइंट बनाएं)",
    importBackup: "बैकअप इम्पोर्ट करें (रिस्टोर करें)",
    resetTitle: "डिफ़ॉल्ट पर रीसेट करें",
    resetDesc: "पूरे डैशबोर्ड को मूल फ़ैक्टरी सेटिंग्स पर रीसेट करें। इससे आपके सभी कस्टम थीम, वॉलपेपर, बुकमार्क, कार्य और नोट्स स्थायी रूप से हट जाएंगे!",
    resetButton: "रीसेट करें और सारा डेटा साफ़ करें",
    aboutTitle: "हमारे बारे में",
    aboutDesc: "हमारी कहानी जानें",
    aboutWelcome: "GeekTabs में आपका स्वागत है",
    aboutText1: "GeekTabs को एक सरल उद्देश्य के साथ बनाया गया था: सामान्य 'नए टैब' पेज को एक सुंदर, व्यक्तिगत और उपयोगी डैशबोर्ड में बदलना।",
    aboutText2: "स्वच्छ डिज़ाइन, स्मार्ट सुविधाओं और गहन कस्टमाइज़ेशन के साथ, GeekTabs वेब पर आपकी यात्रा की बेहतरीन शुरुआत करता है।",
    supportContact: "सहायता और संपर्क",
    restoreSuccess: "बैकअप सफलतापूर्वक रिस्टोर हो गया! पेज अब पुनः लोड होगा।",
    invalidBackup: "अमान्य बैकअप फ़ाइल।",
    failParse: "बैकअप फ़ाइल पढ़ने में विफल।",
    modalTitle: "सारा डेटा रीसेट करें?",
    modalMessage: "यह क्रिया अपरिवर्तनीय है। यह आपकी सभी कस्टम सेटिंग्स, बुकमार्क, कार्य और नोट्स को स्थायी रूप से हटा देगी।",
    modalConfirm: "रीसेट की पुष्टि करें",
    modalCancel: "रद्द करें"
  },
  Norwegian: {
    title: "INNSTILLINGER",
    generalSettings: "Generelle Innstillinger",
    managePreferences: "Administrer grunnleggende preferanser",
    customBoardName: "Egendefinert Tavlenavn",
    boardNameDesc: "Dette navnet vises som en elegant signatur på startsiden. Standard er en hilsen basert på tiden på døgnet.",
    defaultPlaceholder: "Standard: ",
    save: "Lagre",
    saved: "Lagret",
    languageSelection: "Språkvalg",
    langDesc: "Velg ditt foretrukne språk for widgets og kontroller.",
    cardStyle: "Bakgrunnsstil for Kort",
    cardDesc: "Velg mellom Lys (hvit), Mørk (svart) eller Glass (frostet glass) kortstil.",
    whiteBg: "Lys",
    darkBg: "Mørk",
    darkGlass: "Glass",
    dataBackup: "Sikkerhetskopiering & Gjenoppretting",
    dataDesc: "Eksporter bokmerker, gjøremål og notater til en JSON-fil, eller importer en tidligere sikkerhetskopi.",
    exportBackup: "Eksporter Backup (Opprett Gjenopprettingspunkt)",
    importBackup: "Importer Backup (Gjenopprett)",
    resetTitle: "Tilbakestill til Standard",
    resetDesc: "Tilbakestill hele dashbordet til fabrikkinnstillingene. Dette sletter permanent alle temaer, bakgrunner, bokmerker, oppgaver og notater!",
    resetButton: "Tilbakestill & Slett Alle Data",
    aboutTitle: "Om Oss",
    aboutDesc: "Oppdag vår historie",
    aboutWelcome: "Velkommen til GeekTabs",
    aboutText1: "GeekTabs ble laget med et enkelt mål: å forvandle den vanlige nye fanen til et vakkert, personlig og svært funksjonelt dashbord.",
    aboutText2: "Med fokus på rent design, gjennomtenkte funksjoner og bred tilpasning er GeekTabs det perfekte startpunktet på nettet.",
    supportContact: "Støtte & Kontakt",
    restoreSuccess: "Sikkerhetskopi gjenopprettet! Siden lastes inn på nytt.",
    invalidBackup: "Ugyldig sikkerhetskopifil.",
    failParse: "Kunne ikke lese sikkerhetskopifilen.",
    modalTitle: "Tilbakestille alle data?",
    modalMessage: "Denne handlingen kan ikke angres og vil slette alle innstillinger, bokmerker, oppgaver og notater permanent.",
    modalConfirm: "Bekreft Tilbakestilling",
    modalCancel: "Avbryt"
  },
  Thai: {
    title: "การตั้งค่า",
    generalSettings: "การตั้งค่าทั่วไป",
    managePreferences: "จัดการการตั้งค่าพื้นฐาน",
    customBoardName: "ชื่อกระดานแบบกำหนดเอง",
    boardNameDesc: "ชื่อนี้จะแสดงเป็นลายเซ็นบนหน้าแรก โดยค่าเริ่มต้นจะแสดงคำทักทายตามช่วงเวลา",
    defaultPlaceholder: "ค่าเริ่มต้น: ",
    save: "บันทึก",
    saved: "บันทึกแล้ว",
    languageSelection: "เลือกภาษา",
    langDesc: "เลือกภาษาที่คุณต้องการสำหรับวิดเจ็ตและเมนูต่างๆ",
    cardStyle: "สไตล์พื้นหลังการ์ด",
    cardDesc: "เลือกระหว่างการ์ดแบบ สว่าง (ขาว), มืด (ดำ) หรือ กระจก (กระจกฝ้า)",
    whiteBg: "สว่าง",
    darkBg: "มืด",
    darkGlass: "กระจก",
    dataBackup: "สำรองข้อมูลและกู้คืน",
    dataDesc: "ส่งออกบุ๊กมาร์ก รายการสิ่งที่ต้องทำ และโน้ตเป็นไฟล์ JSON หรือนำเข้าไฟล์สำรองที่บันทึกไว้ก่อนหน้า",
    exportBackup: "ส่งออกข้อมูลสำรอง (สร้างจุดกู้คืน)",
    importBackup: "นำเข้าข้อมูลสำรอง (กู้คืนข้อมูล)",
    resetTitle: "รีเซ็ตเป็นค่าเริ่มต้น",
    resetDesc: "รีเซ็ตแดชบอร์ดทั้งหมดกลับเป็นค่าเริ่มต้นจากโรงงาน การดำเนินการนี้จะลบธีม วอลเปเปอร์ บุ๊กมาร์ก งาน และโน้ตทั้งหมดของคุณอย่างถาวร!",
    resetButton: "รีเซ็ตและล้างข้อมูลทั้งหมด",
    aboutTitle: "เกี่ยวกับเรา",
    aboutDesc: "เรื่องราวของเรา",
    aboutWelcome: "ยินดีต้อนรับสู่ GeekTabs",
    aboutText1: "GeekTabs ถูกสร้างขึ้นด้วยเป้าหมายเรียบง่าย เพื่อเปลี่ยนหน้าแท็บใหม่ธรรมดาให้กลายเป็นแดชบอร์ดที่สวยงาม ปรับแต่งได้ และทรงพลัง",
    aboutText2: "ด้วยการออกแบบที่สะอาดตา ฟีเจอร์ที่ใส่ใจ และการปรับแต่งที่หลากหลาย GeekTabs พร้อมเป็นจุดเริ่มต้นที่ดีในทุกการท่องเว็บของคุณ",
    supportContact: "ฝ่ายสนับสนุนและติดต่อ",
    restoreSuccess: "กู้คืนข้อมูลสำรองสำเร็จแล้ว! กำลังรีโหลดหน้าเว็บ",
    invalidBackup: "ไฟล์สำรองข้อมูลไม่ถูกต้อง",
    failParse: "ไม่สามารถอ่านไฟล์สำรองข้อมูลได้",
    modalTitle: "รีเซ็ตข้อมูลทั้งหมดหรือไม่?",
    modalMessage: "การดำเนินการนี้ไม่สามารถย้อนกลับได้ และจะลบการตั้งค่า บุ๊กมาร์ก งาน และโน้ตทั้งหมดของคุณอย่างถาวร",
    modalConfirm: "ยืนยันการรีเซ็ต",
    modalCancel: "ยกเลิก"
  },
  Portuguese: {
    title: "Definições",
    generalSettings: "Definições Gerais",
    managePreferences: "Gerir preferências principais",
    customBoardName: "Nome Personalizado do Painel",
    boardNameDesc: "Este nome será exibido como assinatura na página inicial. Por predefinição, mostra uma saudação consoante a hora.",
    defaultPlaceholder: "Predefinição: ",
    save: "Guardar",
    saved: "Guardado",
    languageSelection: "Seleção de Idioma",
    langDesc: "Escolha o idioma preferido para os widgets e menus.",
    cardStyle: "Estilo de Fundo dos Cartões",
    cardDesc: "Escolha entre o estilo de cartão Claro (branco), Escuro (preto) ou Vidro (vidro fosco).",
    whiteBg: "Claro",
    darkBg: "Escuro",
    darkGlass: "Vidro",
    dataBackup: "Cópia de Segurança e Restauro",
    dataDesc: "Exporte os seus marcadores, tarefas e notas para um ficheiro JSON ou importe uma cópia guardada anteriormente.",
    exportBackup: "Exportar Cópia (Criar Ponto de Restauro)",
    importBackup: "Importar Cópia (Restaurar Dados)",
    resetTitle: "Repor Predefinições",
    resetDesc: "Repor todo o painel para as definições de fábrica. Isto apagará permanentemente os seus temas, fundos, marcadores, tarefas e notas!",
    resetButton: "Repor e Limpar Todos os Dados",
    aboutTitle: "Sobre Nós",
    aboutDesc: "Conheça a nossa história",
    aboutWelcome: "Bem-vindo ao GeekTabs",
    aboutText1: "O GeekTabs foi criado com um objetivo simples: transformar o separador habitual num painel bonito, pessoal e altamente funcional.",
    aboutText2: "Focado num design limpo, funcionalidades úteis e personalização completa, o GeekTabs oferece um ponto de partida de excelência na web.",
    supportContact: "Suporte e Contacto",
    restoreSuccess: "Cópia de segurança restaurada! A página será recarregada.",
    invalidBackup: "Ficheiro de cópia de segurança inválido.",
    failParse: "Falha ao ler o ficheiro de cópia de segurança.",
    modalTitle: "Repor todos os dados?",
    modalMessage: "Esta ação não pode ser desfeita e apagará permanentemente todas as definições, marcadores, tarefas e notas.",
    modalConfirm: "Confirmar Reposição",
    modalCancel: "Cancelar"
  },
  Vietnamese: {
    title: "Cài đặt",
    generalSettings: "Cài đặt chung",
    managePreferences: "Quản lý tùy chọn cốt lõi",
    customBoardName: "Tên bảng tùy chỉnh",
    boardNameDesc: "Tên này sẽ hiển thị như chữ ký tinh tế trên trang chủ. Mặc định là lời chào theo thời gian trong ngày.",
    defaultPlaceholder: "Mặc định: ",
    save: "Lưu",
    saved: "Đã lưu",
    languageSelection: "Chọn ngôn ngữ",
    langDesc: "Chọn ngôn ngữ ưa thích cho các tiện ích và điều khiển.",
    cardStyle: "Kiểu nền thẻ",
    cardDesc: "Chọn giữa kiểu nền thẻ Sáng (trắng), Tối (đen) hoặc Kính (kính mờ).",
    whiteBg: "Sáng",
    darkBg: "Tối",
    darkGlass: "Kính",
    dataBackup: "Sao lưu & Khôi phục dữ liệu",
    dataDesc: "Xuất dấu trang, việc cần làm và ghi chú của bạn sang tệp JSON hoặc nhập bản sao lưu đã lưu trước đó.",
    exportBackup: "Xuất bản sao lưu (Tạo điểm khôi phục)",
    importBackup: "Nhập bản sao lưu (Khôi phục dữ liệu)",
    resetTitle: "Đặt lại mặc định",
    resetDesc: "Đặt lại toàn bộ bảng điều khiển về mặc định ban đầu. Thao tác này sẽ xóa vĩnh viễn giao diện, hình nền, dấu trang, công việc và ghi chú của bạn!",
    resetButton: "Đặt lại & Xóa toàn bộ dữ liệu",
    aboutTitle: "Giới thiệu",
    aboutDesc: "Câu chuyện của chúng tôi",
    aboutWelcome: "Chào mừng đến với GeekTabs",
    aboutText1: "GeekTabs được tạo ra với một mục tiêu đơn giản: biến trang tab mới thông thường thành một bảng điều khiển đẹp mắt, cá nhân hóa và giàu tính năng.",
    aboutText2: "Với thiết kế gọn gàng, tính năng chu đáo và khả năng tùy biến linh hoạt, GeekTabs mang đến một điểm khởi đầu tốt hơn trên web.",
    supportContact: "Hỗ trợ & Liên hệ",
    restoreSuccess: "Khôi phục bản sao lưu thành công! Đang tải lại trang.",
    invalidBackup: "Tệp sao lưu không hợp lệ.",
    failParse: "Không thể đọc tệp sao lưu.",
    modalTitle: "Đặt lại toàn bộ dữ liệu?",
    modalMessage: "Hành động này không thể hoàn tác và sẽ xóa vĩnh viễn mọi cài đặt, dấu trang, công việc và ghi chú của bạn.",
    modalConfirm: "Xác nhận đặt lại",
    modalCancel: "Hủy"
  },
  Polish: {
    title: "Ustawienia",
    generalSettings: "Ustawienia ogólne",
    managePreferences: "Zarządzaj głównymi preferencjami",
    customBoardName: "Własna nazwa tablicy",
    boardNameDesc: "Ta nazwa będzie wyświetlana jako elegancki podpis na stronie głównej. Domyślnie pokazuje powitanie zależne od pory dnia.",
    defaultPlaceholder: "Domyślnie: ",
    save: "Zapisz",
    saved: "Zapisano",
    languageSelection: "Wybór języka",
    langDesc: "Wybierz preferowany język widżetów i elementów sterujących.",
    cardStyle: "Styl tła kart",
    cardDesc: "Wybierz styl tła kart: Jasny (biały), Ciemny (czarny) lub Szkło (matowe szkło).",
    whiteBg: "Jasny",
    darkBg: "Ciemny",
    darkGlass: "Szkło",
    dataBackup: "Kopia zapasowa i przywracanie",
    dataDesc: "Wyeksportuj zakładki, zadania i notatki do pliku JSON lub zaimportuj wcześniej zapisaną kopię zapasową.",
    exportBackup: "Eksportuj kopię (Utwórz punkt przywracania)",
    importBackup: "Importuj kopię (Przywróć dane)",
    resetTitle: "Przywróć ustawienia domyślne",
    resetDesc: "Przywróć cały panel do ustawień fabrycznych. Spowoduje to trwałe usunięcie motywów, tapet, zakładek, zadań i notatek!",
    resetButton: "Resetuj i wyczyść wszystkie dane",
    aboutTitle: "O nas",
    aboutDesc: "Poznaj naszą historię",
    aboutWelcome: "Witamy w GeekTabs",
    aboutText1: "GeekTabs powstał z prostym celem: zamienić zwykłą stronę nowej karty w piękny, spersonalizowany i funkcjonalny pulpit.",
    aboutText2: "Dzięki przejrzystemu projektowi, przemyślanym funkcjom i szerokiej personalizacji GeekTabs oferuje lepszy punkt startowy w sieci.",
    supportContact: "Wsparcie i kontakt",
    restoreSuccess: "Kopia zapasowa została przywrócona! Strona zostanie odświeżona.",
    invalidBackup: "Nieprawidłowy plik kopii zapasowej.",
    failParse: "Nie udało się odczytać pliku kopii zapasowej.",
    modalTitle: "Zresetować wszystkie dane?",
    modalMessage: "Tej operacji nie można cofnąć — trwale usunie ona wszystkie ustawienia, zakładki, zadania i notatki.",
    modalConfirm: "Potwierdź reset",
    modalCancel: "Anuluj"
  },
  Danish: {
    title: "Indstillinger",
    generalSettings: "Generelle indstillinger",
    managePreferences: "Administrer kernepræferencer",
    customBoardName: "Brugerdefineret tavlenavn",
    boardNameDesc: "Dette navn vises som en elegant signatur på forsiden. Som standard vises en hilsen efter tidspunktet på dagen.",
    defaultPlaceholder: "Standard: ",
    save: "Gem",
    saved: "Gemt",
    languageSelection: "Valg af sprog",
    langDesc: "Vælg dit foretrukne sprog til widgets og betjening.",
    cardStyle: "Baggrundsstil for kort",
    cardDesc: "Vælg mellem Lys (hvid), Mørk (sort) eller Glas (frostet glas) baggrundsstil for kort.",
    whiteBg: "Lys",
    darkBg: "Mørk",
    darkGlass: "Glas",
    dataBackup: "Sikkerhedskopiering og gendannelse",
    dataDesc: "Eksporter dine bogmærker, opgaver og noter til en JSON-fil, eller importer en tidligere gemt sikkerhedskopi.",
    exportBackup: "Eksporter kopi (Opret gendannelsespunkt)",
    importBackup: "Importer kopi (Gendan data)",
    resetTitle: "Nulstil til standard",
    resetDesc: "Nulstil hele dashboardet til fabriksindstillinger. Dette sletter permanent dine temaer, baggrunde, bogmærker, opgaver og noter!",
    resetButton: "Nulstil og ryd alle data",
    aboutTitle: "Om os",
    aboutDesc: "Lær historien bag at kende",
    aboutWelcome: "Velkommen til GeekTabs",
    aboutText1: "GeekTabs blev skabt med et enkelt mål: at forvandle den almindelige nye fane til et smukt, personligt og funktionelt dashboard.",
    aboutText2: "Med et rent design, gennemtænkte funktioner og fleksibel tilpasning giver GeekTabs dig et bedre udgangspunkt på nettet.",
    supportContact: "Support og kontakt",
    restoreSuccess: "Sikkerhedskopi gendannet! Siden genindlæses.",
    invalidBackup: "Ugyldig sikkerhedskopifil.",
    failParse: "Kunne ikke læse sikkerhedskopifilen.",
    modalTitle: "Nulstil alle data?",
    modalMessage: "Denne handling kan ikke fortrydes og vil permanent slette alle dine indstillinger, bogmærker, opgaver og noter.",
    modalConfirm: "Bekræft nulstilling",
    modalCancel: "Annuller"
  },
  Turkish: {
    title: "Ayarlar",
    generalSettings: "Genel Ayarlar",
    managePreferences: "Temel tercihleri yönetin",
    customBoardName: "Özel Pano Adı",
    boardNameDesc: "Bu ad ana sayfada zarif bir imza olarak görünür. Varsayılan olarak günün saatine göre bir selamlama gösterir.",
    defaultPlaceholder: "Varsayılan: ",
    save: "Kaydet",
    saved: "Kaydedildi",
    languageSelection: "Dil Seçimi",
    langDesc: "Bileşenler ve kontroller için tercih ettiğiniz dili seçin.",
    cardStyle: "Kart Arka Plan Stili",
    cardDesc: "Açık (beyaz), Koyu (siyah) veya Cam (buzlu cam) kart arka plan stilleri arasından seçim yapın.",
    whiteBg: "Açık",
    darkBg: "Koyu",
    darkGlass: "Cam",
    dataBackup: "Veri Yedekleme ve Geri Yükleme",
    dataDesc: "Yer imlerinizi, yapılacaklarınızı ve notlarınızı JSON dosyasına aktarın veya daha önce kaydedilmiş bir yedeği içe aktarın.",
    exportBackup: "Yedeği Dışa Aktar (Geri Yükleme Noktası Oluştur)",
    importBackup: "Yedeği İçe Aktar (Verileri Geri Yükle)",
    resetTitle: "Varsayılanlara Sıfırla",
    resetDesc: "Tüm panoyu fabrika varsayılanlarına sıfırlayın. Bu işlem temalarınızı, duvar kağıtlarınızı, yer imlerinizi, görevlerinizi ve notlarınızı kalıcı olarak siler!",
    resetButton: "Sıfırla ve Tüm Verileri Temizle",
    aboutTitle: "Hakkımızda",
    aboutDesc: "Hikayemizi tanıyın",
    aboutWelcome: "GeekTabs'a Hoş Geldiniz",
    aboutText1: "GeekTabs basit bir amaçla oluşturuldu: sıradan yeni sekme sayfasını güzel, kişisel ve işlevsel bir panoya dönüştürmek.",
    aboutText2: "Sade tasarım, özenli özellikler ve kapsamlı kişiselleştirme ile GeekTabs web'de daha iyi bir başlangıç noktası sunar.",
    supportContact: "Destek ve İletişim",
    restoreSuccess: "Yedek başarıyla geri yüklendi! Sayfa yeniden yükleniyor.",
    invalidBackup: "Geçersiz yedekleme dosyası.",
    failParse: "Yedekleme dosyası ayrıştırılamadı.",
    modalTitle: "Tüm veriler sıfırlansın mı?",
    modalMessage: "Bu işlem geri alınamaz ve tüm ayarlarınızı, yer imlerinizi, görevlerinizi ve notlarınızı kalıcı olarak siler.",
    modalConfirm: "Sıfırlamayı Onayla",
    modalCancel: "İptal"
  },
  Greek: {
    title: "Ρυθμίσεις",
    generalSettings: "Γενικές Ρυθμίσεις",
    managePreferences: "Διαχείριση βασικών προτιμήσεων",
    customBoardName: "Προσαρμοσμένο Όνομα Πίνακα",
    boardNameDesc: "Αυτό το όνομα θα εμφανίζεται ως κομψή υπογραφή στην αρχική σελίδα. Από προεπιλογή εμφανίζει χαιρετισμό ανάλογα με την ώρα.",
    defaultPlaceholder: "Προεπιλογή: ",
    save: "Αποθήκευση",
    saved: "Αποθηκεύτηκε",
    languageSelection: "Επιλογή Γλώσσας",
    langDesc: "Επιλέξτε την προτιμώμενη γλώσσα για τα widgets και τα χειριστήρια.",
    cardStyle: "Στυλ Φόντου Καρτών",
    cardDesc: "Επιλέξτε μεταξύ Φωτεινού (λευκό), Σκούρου (μαύρο) ή Γυάλινου (παγωμένο γυαλί) στυλ φόντου καρτών.",
    whiteBg: "Φωτεινό",
    darkBg: "Σκούρο",
    darkGlass: "Γυαλί",
    dataBackup: "Αντίγραφα Ασφαλείας & Επαναφορά",
    dataDesc: "Εξαγάγετε τους σελιδοδείκτες, τις εργασίες και τις σημειώσεις σας σε αρχείο JSON ή εισαγάγετε ένα αποθηκευμένο αντίγραφο.",
    exportBackup: "Εξαγωγή Αντιγράφου (Σημείο Επαναφοράς)",
    importBackup: "Εισαγωγή Αντιγράφου (Επαναφορά Δεδομένων)",
    resetTitle: "Επαναφορά Προεπιλογών",
    resetDesc: "Επαναφέρετε ολόκληρο τον πίνακα στις εργοστασιακές ρυθμίσεις. Αυτό θα διαγράψει οριστικά τα θέματα, τις ταπετσαρίες, τους σελιδοδείκτες, τις εργασίες και τις σημειώσεις σας!",
    resetButton: "Επαναφορά & Εκκαθάριση Όλων των Δεδομένων",
    aboutTitle: "Σχετικά με εμάς",
    aboutDesc: "Γνωρίστε την ιστορία μας",
    aboutWelcome: "Καλώς ήρθατε στο GeekTabs",
    aboutText1: "Το GeekTabs δημιουργήθηκε με έναν απλό στόχο: να μετατρέψει τη συνηθισμένη σελίδα νέας καρτέλας σε έναν όμορφο, προσωπικό και λειτουργικό πίνακα.",
    aboutText2: "Με καθαρό σχεδιασμό, προσεγμένες λειτουργίες και ευέλικτη προσαρμογή, το GeekTabs προσφέρει ένα καλύτερο σημείο εκκίνησης στο διαδίκτυο.",
    supportContact: "Υποστήριξη & Επικοινωνία",
    restoreSuccess: "Το αντίγραφο επαναφέρθηκε με επιτυχία! Επαναφόρτωση σελίδας.",
    invalidBackup: "Μη έγκυρο αρχείο αντιγράφου ασφαλείας.",
    failParse: "Αποτυχία ανάγνωσης του αρχείου αντιγράφου ασφαλείας.",
    modalTitle: "Επαναφορά όλων των δεδομένων;",
    modalMessage: "Αυτή η ενέργεια δεν μπορεί να αναιρεθεί και θα διαγράψει οριστικά όλες τις ρυθμίσεις, τους σελιδοδείκτες, τις εργασίες και τις σημειώσεις σας.",
    modalConfirm: "Επιβεβαίωση Επαναφοράς",
    modalCancel: "Ακύρωση"
  },
  Belgum: {
    title: "Instellingen",
    generalSettings: "Algemene instellingen",
    managePreferences: "Beheer uw belangrijkste voorkeuren",
    customBoardName: "Aangepaste bordnaam",
    boardNameDesc: "Deze naam wordt getoond als een stijlvolle handtekening op de startpagina. Standaard verschijnt er een tijdsgebonden begroeting.",
    defaultPlaceholder: "Standaard: ",
    save: "Opslaan",
    saved: "Opgeslagen",
    languageSelection: "Taalselectie",
    langDesc: "Kies de voorkeurstaal voor widgets en bedieningselementen.",
    cardStyle: "Kaartachtergrondstijl",
    cardDesc: "Kies tussen Licht (wit), Donker (zwart) of Glas (matglas) als kaartachtergrond.",
    whiteBg: "Licht",
    darkBg: "Donker",
    darkGlass: "Glas",
    dataBackup: "Back-up & Herstel",
    dataDesc: "Exporteer uw bladwijzers, taken en notities naar een JSON-bestand of zet een eerder bewaarde back-up terug.",
    exportBackup: "Back-up exporteren (Herstelpunt)",
    importBackup: "Back-up importeren (Gegevens herstellen)",
    resetTitle: "Standaardwaarden herstellen",
    resetDesc: "Zet uw volledige dashboard terug naar de fabrieksinstellingen. Dit wist definitief al uw thema’s, achtergronden, bladwijzers, taken en notities!",
    resetButton: "Herstellen & Alle gegevens wissen",
    aboutTitle: "Over ons",
    aboutDesc: "Ontdek ons verhaal",
    aboutWelcome: "Welkom bij GeekTabs",
    aboutText1: "GeekTabs is gebouwd met één helder doel: van het standaard nieuwe tabblad een overzichtelijke, persoonlijke en doordachte werkplek maken.",
    aboutText2: "Met strak design, praktische tools en vlotte aanpasbaarheid biedt GeekTabs u elke dag een rustiger vertrekpunt op het web.",
    supportContact: "Ondersteuning & Contact",
    restoreSuccess: "Back-up met succes hersteld! De pagina wordt opnieuw geladen.",
    invalidBackup: "Ongeldig back-upbestand.",
    failParse: "Kon het back-upbestand niet inlezen.",
    modalTitle: "Alle gegevens resetten?",
    modalMessage: "Deze actie kan niet ongedaan worden gemaakt en wist al uw instellingen, bladwijzers, taken en notities definitief.",
    modalConfirm: "Reset bevestigen",
    modalCancel: "Annuleren"
  }
};

const SETTINGS_EXTRA_T: Record<string, {
  preferences: string;
  closeNav: string;
  hideSidebar: string;
  showSidebar: string;
  toggleSidebar: string;
  removeName: string;
  exportSuccess: string;
  exportFailed: string;
  aboutPrivacyTitle: string;
  aboutPrivacyBody: string;
}> = {
  English: {
    preferences: 'Preferences',
    closeNav: 'Close navigation',
    hideSidebar: 'Hide sidebar',
    showSidebar: 'Show sidebar',
    toggleSidebar: 'Toggle sidebar',
    removeName: 'Remove Name',
    exportSuccess: 'Backup created (Bookmarks, Calendar Events & Reminders, To-Do, Notes, Settings & Wallpapers).',
    exportFailed: 'Failed to export backup file.',
    aboutPrivacyTitle: 'Zero Data Collection & Local-First Privacy',
    aboutPrivacyBody: 'GeekTabs does not collect, track, profile, or sell your browsing activity, searches, notes, tasks, bookmarks, calendar events, or personal settings. All workspace data stays strictly on your device in your browser unless you optionally sign in for private Cloud Backup.',
  },
  Chinese: {
    preferences: '偏好设置',
    closeNav: '关闭导航',
    hideSidebar: '隐藏侧边栏',
    showSidebar: '显示侧边栏',
    toggleSidebar: '切换侧边栏',
    removeName: '清除名称',
    exportSuccess: '备份已创建（书签、日历日程与提醒、待办事项、笔记、设置及壁纸）。',
    exportFailed: '导出备份文件失败。',
    aboutPrivacyTitle: '不收集个人数据 · 本地隐私优先',
    aboutPrivacyBody: 'GeekTabs 不会收集、追踪或出售您的浏览记录、搜索内容、笔记、待办事项、书签、日历日程或个人设置。除非您主动选择登录以启用私人云备份，否则所有工作区数据仅保存在您的本地浏览器中。',
  },
  'Chinese Traditional': {
    preferences: '偏好設定',
    closeNav: '關閉導覽',
    hideSidebar: '隱藏側邊欄',
    showSidebar: '顯示側邊欄',
    toggleSidebar: '切換側邊欄',
    removeName: '清除名稱',
    exportSuccess: '備份已建立（書籤、行事曆行程與提醒、待辦事項、筆記、設定與桌布）。',
    exportFailed: '匯出備份檔案失敗。',
    aboutPrivacyTitle: '不蒐集個人資料 · 本機隱私優先',
    aboutPrivacyBody: 'GeekTabs 不會蒐集、追蹤或販售您的瀏覽紀錄、搜尋內容、筆記、待辦事項、書籤、行事曆或個人設定。除非您主動選擇登入以啟用私人雲端備份，否則所有工作區資料皆僅儲存於您的本機瀏覽器中。',
  },
  Spanish: {
    preferences: 'Preferencias',
    closeNav: 'Cerrar navegación',
    hideSidebar: 'Ocultar barra lateral',
    showSidebar: 'Mostrar barra lateral',
    toggleSidebar: 'Alternar barra lateral',
    removeName: 'Eliminar nombre',
    exportSuccess: 'Copia creada (Marcadores, Eventos y Recordatorios de Calendario, Tareas, Notas, Ajustes y Fondos).',
    exportFailed: 'Error al exportar el archivo de copia de seguridad.',
    aboutPrivacyTitle: 'Cero recopilación de datos y privacidad local',
    aboutPrivacyBody: 'GeekTabs no recopila, rastrea ni vende tu historial de navegación, búsquedas, notas, tareas, marcadores, eventos ni ajustes personales. Todo permanece localmente en tu navegador salvo que inicies sesión opcionalmente para usar la copia privada en la nube.',
  },
  French: {
    preferences: 'Préférences',
    closeNav: 'Fermer la navigation',
    hideSidebar: 'Masquer la barre latérale',
    showSidebar: 'Afficher la barre latérale',
    toggleSidebar: 'Basculer la barre latérale',
    removeName: 'Supprimer le nom',
    exportSuccess: 'Sauvegarde créée (Signets, Événements et Rappels du Calendrier, Tâches, Notes, Paramètres et Fonds d’écran).',
    exportFailed: 'Échec de l’exportation du fichier de sauvegarde.',
    aboutPrivacyTitle: 'Aucune collecte de données & confidentialité locale',
    aboutPrivacyBody: 'GeekTabs ne collecte, ne suit et ne vend jamais votre navigation, vos recherches, notes, tâches, signets, événements ou préférences. Toutes vos données restent localement dans votre navigateur, sauf si vous activez volontairement la sauvegarde cloud privée.',
  },
  German: {
    preferences: 'Einstellungen',
    closeNav: 'Navigation schließen',
    hideSidebar: 'Seitenleiste ausblenden',
    showSidebar: 'Seitenleiste einblenden',
    toggleSidebar: 'Seitenleiste umschalten',
    removeName: 'Namen entfernen',
    exportSuccess: 'Sicherung erstellt (Lesezeichen, Kalendertermine & Erinnerungen, Aufgaben, Notizen, Einstellungen & Hintergründe).',
    exportFailed: 'Sicherung konnte nicht exportiert werden.',
    aboutPrivacyTitle: 'Keine Datenerfassung & Lokale Privatsphäre',
    aboutPrivacyBody: 'GeekTabs sammelt, verfolgt oder verkauft weder Ihren Browserverlauf noch Ihre Suchen, Notizen, Aufgaben, Lesezeichen, Termine oder Einstellungen. Alle Arbeitsbereichsdaten verbleiben lokal in Ihrem Browser, sofern Sie nicht optional das private Cloud-Backup nutzen.',
  },
  Japanese: {
    preferences: '環境設定',
    closeNav: 'ナビゲーションを閉じる',
    hideSidebar: 'サイドバーを非表示',
    showSidebar: 'サイドバーを表示',
    toggleSidebar: 'サイドバーを切り替え',
    removeName: '名前を削除',
    exportSuccess: 'バックアップを作成しました（ブックマーク、カレンダー予定・リマインダー、To-Do、メモ、設定、壁紙）。',
    exportFailed: 'バックアップファイルのエクスポートに失敗しました。',
    aboutPrivacyTitle: 'データ収集なし・ローカル優先のプライバシー',
    aboutPrivacyBody: 'GeekTabs は閲覧履歴、検索内容、メモ、タスク、ブックマーク、カレンダー予定、設定などの個人データを収集・追跡・販売しません。任意でプライベートクラウドバックアップにログインしない限り、すべてのデータはブラウザ内にのみ保存されます。',
  },
  Korean: {
    preferences: '환경설정',
    closeNav: '탐색 닫기',
    hideSidebar: '사이드바 숨기기',
    showSidebar: '사이드바 표시',
    toggleSidebar: '사이드바 전환',
    removeName: '이름 지우기',
    exportSuccess: '백업이 생성되었습니다(북마크, 캘린더 일정 및 알림, 할 일, 노트, 설정 및 배경화면).',
    exportFailed: '백업 파일 내보내기에 실패했습니다.',
    aboutPrivacyTitle: '데이터 수집 없음 및 로컬 우선 개인정보 보호',
    aboutPrivacyBody: 'GeekTabs는 검색 기록, 메모, 할 일, 북마크, 일정 및 설정 등 사용자의 개인 활동 데이터를 수집·추적·판매하지 않습니다. 선택적 비공개 클라우드 백업을 위해 로그인하지 않는 한 모든 데이터는 브라우저 내부에만 보관됩니다.',
  },
  Italian: {
    preferences: 'Preferenze',
    closeNav: 'Chiudi navigazione',
    hideSidebar: 'Nascondi barra laterale',
    showSidebar: 'Mostra barra laterale',
    toggleSidebar: 'Attiva/disattiva barra laterale',
    removeName: 'Rimuovi nome',
    exportSuccess: 'Backup creato (Segnalibri, Eventi e Promemoria del Calendario, Cose da fare, Note, Impostazioni e Sfondi).',
    exportFailed: 'Esportazione del file di backup non riuscita.',
    aboutPrivacyTitle: 'Nessuna raccolta dati e privacy locale',
    aboutPrivacyBody: 'GeekTabs non raccoglie, traccia né vende attività di navigazione, ricerche, note, attività, segnalibri, eventi o preferenze. I dati restano localmente nel browser a meno che tu non scelga di attivare il backup cloud privato.',
  },
  Russian: {
    preferences: 'Параметры',
    closeNav: 'Закрыть меню',
    hideSidebar: 'Скрыть боковую панель',
    showSidebar: 'Показать боковую панель',
    toggleSidebar: 'Переключить боковую панель',
    removeName: 'Удалить имя',
    exportSuccess: 'Резервная копия создана (Закладки, События и Напоминания, Задачи, Заметки, Настройки и Обои).',
    exportFailed: 'Не удалось экспортировать файл резервной копии.',
    aboutPrivacyTitle: 'Без сбора данных и локальная приватность',
    aboutPrivacyBody: 'GeekTabs не собирает, не отслеживает и не продаёт ваши запросы, заметки, задачи, закладки, события или настройки. Все данные остаются локально в браузере, если вы сами не включите личное облачное резервирование.',
  },
  Luxembourgish: {
    preferences: 'Preferenzen',
    closeNav: 'Navigatioun zoumaachen',
    hideSidebar: 'Säiteleiste verstoppen',
    showSidebar: 'Säiteleiste weisen',
    toggleSidebar: 'Säiteleiste ëmschalten',
    removeName: 'Numm läschen',
    exportSuccess: 'Backup erstallt (Lesezeechen, Kalenner-Eventer & Erënnerungen, Aufgaben, Notizen, Astellungen & Hannergrënn).',
    exportFailed: 'De Backup konnt net exportéiert ginn.',
    aboutPrivacyTitle: 'Keng Datesammlung & Lokal Privatsphär',
    aboutPrivacyBody: 'GeekTabs sammelt, verfollegt a verkeeft keng Surfactivitéiten, Notizen, Aufgaben, Lieszeechen, Kalennerevenementer oder Astellungen. Alles bleift lokal an Ärem Browser, ausser Dir mellt Iech optional fir de private Cloud-Backup un.',
  },
  Dutch: {
    preferences: 'Voorkeuren',
    closeNav: 'Navigatie sluiten',
    hideSidebar: 'Zijbalk verbergen',
    showSidebar: 'Zijbalk tonen',
    toggleSidebar: 'Zijbalk schakelen',
    removeName: 'Naam verwijderen',
    exportSuccess: 'Back-up gemaakt (Bladwijzers, Agenda-afspraken & Herinneringen, Taken, Notities, Instellingen & Achtergronden).',
    exportFailed: 'Exporteren van back-upbestand mislukt.',
    aboutPrivacyTitle: 'Geen gegevensverzameling & lokale privacy',
    aboutPrivacyBody: 'GeekTabs verzamelt, volgt of verkoopt uw surfgedrag, zoekopdrachten, notities, taken, bladwijzers, agenda-items of instellingen niet. Alles blijft lokaal in uw browser tenzij u optioneel inlogt voor privé cloudback-up.',
  },
  Swedish: {
    preferences: 'Inställningar',
    closeNav: 'Stäng navigering',
    hideSidebar: 'Dölj sidofält',
    showSidebar: 'Visa sidofält',
    toggleSidebar: 'Växla sidofält',
    removeName: 'Ta bort namn',
    exportSuccess: 'Säkerhetskopia skapad (Bokmärken, Kalenderhändelser & Påminnelser, Att göra, Anteckningar, Inställningar & Bakgrunder).',
    exportFailed: 'Misslyckades med att exportera säkerhetskopian.',
    aboutPrivacyTitle: 'Ingen datainsamling & lokal integritet',
    aboutPrivacyBody: 'GeekTabs samlar inte in, spårar eller säljer din surfaktivitet, dina sökningar, anteckningar, uppgifter, bokmärken, kalenderhändelser eller inställningar. Allt stannar lokalt i webbläsaren om du inte frivilligt loggar in för privat molnbackup.',
  },
  Finnish: {
    preferences: 'Asetukset',
    closeNav: 'Sulje valikko',
    hideSidebar: 'Piilota sivupalkki',
    showSidebar: 'Näytä sivupalkki',
    toggleSidebar: 'Vaihda sivupalkki',
    removeName: 'Poista nimi',
    exportSuccess: 'Varmuuskopio luotu (Kirjanmerkit, Kalenteritapahtumat ja Muistutukset, Tehtävät, Muistiinpanot, Asetukset ja Taustakuvat).',
    exportFailed: 'Varmuuskopiotiedoston vienti epäonnistui.',
    aboutPrivacyTitle: 'Ei tiedonkeruuta & paikallinen tietosuoja',
    aboutPrivacyBody: 'GeekTabs ei kerää, seuraa tai myy selaushistoriaasi, hakujasi, muistiinpanojasi, tehtäviäsi, kirjanmerkkejäsi, kalenterimerkintöjäsi tai asetuksiasi. Kaikki tiedot pysyvät paikallisesti selaimessasi, ellet erikseen kirjaudu yksityistä pilvivarmuuskopiota varten.',
  },
  Hindi: {
    preferences: 'प्राथमिकताएँ',
    closeNav: 'नेविगेशन बंद करें',
    hideSidebar: 'साइडबार छिपाएं',
    showSidebar: 'साइडबार दिखाएं',
    toggleSidebar: 'साइडबार टॉगल करें',
    removeName: 'नाम हटाएं',
    exportSuccess: 'बैकअप बन गया (बुकमार्क, कैलेंडर ईवेंट और रिमाइंडर, कार्य, नोट्स, सेटिंग्स और वॉलपेपर)।',
    exportFailed: 'बैकअप फ़ाइल निर्यात करने में विफल।',
    aboutPrivacyTitle: 'शून्य डेटा संग्रह और स्थानीय गोपनीयता',
    aboutPrivacyBody: 'GeekTabs आपकी ब्राउज़िंग गतिविधि, खोज, नोट्स, कार्य, बुकमार्क, कैलेंडर ईवेंट या व्यक्तिगत सेटिंग्स को एकत्र, ट्रैक या बेचता नहीं है। जब तक आप वैकल्पिक निजी क्लाउड बैकअप के लिए साइन इन नहीं करते, सभी डेटा आपके ब्राउज़र में स्थानीय रहता है।',
  },
  Norwegian: {
    preferences: 'Innstillinger',
    closeNav: 'Lukk navigasjon',
    hideSidebar: 'Skjul sidepanel',
    showSidebar: 'Vis sidepanel',
    toggleSidebar: 'Veksle sidepanel',
    removeName: 'Fjern navn',
    exportSuccess: 'Sikkerhetskopi opprettet (Bokmerker, Kalenderhendelser & Påminnelser, Gjøremål, Notater, Innstillinger & Bakgrunner).',
    exportFailed: 'Kunne ikke eksportere sikkerhetskopifil.',
    aboutPrivacyTitle: 'Ingen datainnsamling og lokalt personvern',
    aboutPrivacyBody: 'GeekTabs samler ikke inn, sporer eller selger nettleseraktivitet, søk, notater, gjøremål, bokmerker, kalenderhendelser eller innstillinger. Alt forblir lokalt i nettleseren med mindre du velger å logge inn for privat skysikkerhetskopi.',
  },
  Thai: {
    preferences: 'การตั้งค่า',
    closeNav: 'ปิดเมนูนำทาง',
    hideSidebar: 'ซ่อนแถบด้านข้าง',
    showSidebar: 'แสดงแถบด้านข้าง',
    toggleSidebar: 'สลับแถบด้านข้าง',
    removeName: 'ลบชื่อ',
    exportSuccess: 'สร้างไฟล์สำรองข้อมูลแล้ว (บุ๊กมาร์ก, กิจกรรมและเตือนความจำปฏิทิน, สิ่งที่ต้องทำ, โน้ต, การตั้งค่า และวอลเปเปอร์)',
    exportFailed: 'ส่งออกไฟล์สำรองข้อมูลไม่สำเร็จ',
    aboutPrivacyTitle: 'ไม่เก็บข้อมูลผู้ใช้และเน้นความเป็นส่วนตัวบนเครื่อง',
    aboutPrivacyBody: 'GeekTabs ไม่เก็บ ติดตาม หรือขายข้อมูลการท่องเว็บ การค้นหา โน้ต รายการงาน บุ๊กมาร์ก ปฏิทิน หรือการตั้งค่าของคุณ ข้อมูลทั้งหมดอยู่บนเบราว์เซอร์ของคุณ เว้นแต่คุณจะเลือกเข้าสู่ระบบเพื่อสำรองข้อมูลบนคลาวด์ส่วนตัว',
  },
  Portuguese: {
    preferences: 'Preferências',
    closeNav: 'Fechar navegação',
    hideSidebar: 'Ocultar barra lateral',
    showSidebar: 'Mostrar barra lateral',
    toggleSidebar: 'Alternar barra lateral',
    removeName: 'Remover Nome',
    exportSuccess: 'Cópia de segurança criada (Marcadores, Eventos e Lembretes de Calendário, Tarefas, Notas, Definições e Fundos).',
    exportFailed: 'Falha ao exportar o ficheiro de cópia de segurança.',
    aboutPrivacyTitle: 'Sem recolha de dados e privacidade local',
    aboutPrivacyBody: 'O GeekTabs não recolhe, rastreia nem vende a sua navegação, pesquisas, notas, tarefas, marcadores, eventos ou definições pessoais. Todos os dados permanecem localmente no navegador, a menos que opte por iniciar sessão para cópia privada na nuvem.',
  },
  Vietnamese: {
    preferences: 'Tùy chọn',
    closeNav: 'Đóng điều hướng',
    hideSidebar: 'Ẩn thanh bên',
    showSidebar: 'Hiện thanh bên',
    toggleSidebar: 'Bật/tắt thanh bên',
    removeName: 'Xóa tên',
    exportSuccess: 'Đã tạo bản sao lưu (Dấu trang, Sự kiện & Nhắc nhở Lịch, Việc cần làm, Ghi chú, Cài đặt & Hình nền).',
    exportFailed: 'Xuất tệp sao lưu thất bại.',
    aboutPrivacyTitle: 'Không thu thập dữ liệu & Quyền riêng tư cục bộ',
    aboutPrivacyBody: 'GeekTabs không thu thập, theo dõi hay bán lịch sử duyệt web, tìm kiếm, ghi chú, công việc, dấu trang, lịch hoặc cài đặt cá nhân của bạn. Mọi dữ liệu luôn nằm cục bộ trong trình duyệt trừ khi bạn chủ động đăng nhập để sao lưu đám mây riêng tư.',
  },
  Polish: {
    preferences: 'Preferencje',
    closeNav: 'Zamknij nawigację',
    hideSidebar: 'Ukryj pasek boczny',
    showSidebar: 'Pokaż pasek boczny',
    toggleSidebar: 'Przełącz pasek boczny',
    removeName: 'Usuń nazwę',
    exportSuccess: 'Utworzono kopię zapasową (Zakładki, Wydarzenia i Przypomnienia Kalendarza, Zadania, Notatki, Ustawienia i Tapety).',
    exportFailed: 'Nie udało się wyeksportować pliku kopii zapasowej.',
    aboutPrivacyTitle: 'Brak zbierania danych i lokalna prywatność',
    aboutPrivacyBody: 'GeekTabs nie zbiera, nie śledzi ani nie sprzedaje Twojej aktywności, wyszukiwań, notatek, zadań, zakładek, wydarzeń ani ustawień. Wszystkie dane pozostają lokalnie w przeglądarce, chyba że opcjonalnie włączysz prywatną kopię w chmurze.',
  },
  Danish: {
    preferences: 'Præferencer',
    closeNav: 'Luk navigation',
    hideSidebar: 'Skjul sidepanel',
    showSidebar: 'Vis sidepanel',
    toggleSidebar: 'Skift sidepanel',
    removeName: 'Fjern navn',
    exportSuccess: 'Sikkerhedskopi oprettet (Bogmærker, Kalenderbegivenheder & Påmindelser, Opgaver, Noter, Indstillinger & Baggrunde).',
    exportFailed: 'Kunne ikke eksportere sikkerhedskopifil.',
    aboutPrivacyTitle: 'Ingen dataindsamling & lokalt privatliv',
    aboutPrivacyBody: 'GeekTabs indsamler, sporer eller sælger ikke din browseraktivitet, søgninger, noter, opgaver, bogmærker, kalenderposter eller indstillinger. Alt forbliver lokalt i din browser, medmindre du frivilligt logger ind for privat cloud-backup.',
  },
  Turkish: {
    preferences: 'Tercihler',
    closeNav: 'Gezinmeyi kapat',
    hideSidebar: 'Kenar çubuğunu gizle',
    showSidebar: 'Kenar çubuğunu göster',
    toggleSidebar: 'Kenar çubuğunu aç/kapat',
    removeName: 'Adı Kaldır',
    exportSuccess: 'Yedek oluşturuldu (Yer İmleri, Takvim Etkinlikleri ve Hatırlatıcılar, Yapılacaklar, Notlar, Ayarlar ve Duvar Kağıtları).',
    exportFailed: 'Yedekleme dosyası dışa aktarılamadı.',
    aboutPrivacyTitle: 'Veri Toplama Yok & Yerel Gizlilik',
    aboutPrivacyBody: 'GeekTabs gezinme geçmişinizi, aramalarınızı, notlarınızı, görevlerinizi, yer imlerinizi, takvim kayıtlarınızı veya ayarlarınızı toplamaz, izlemez ve satmaz. İsteğe bağlı özel bulut yedeklemesi için oturum açmadığınız sürece tüm veriler tarayıcınızda yerel kalır.',
  },
  Greek: {
    preferences: 'Προτιμήσεις',
    closeNav: 'Κλείσιμο πλοήγησης',
    hideSidebar: 'Απόκρυψη πλαϊνής γραμμής',
    showSidebar: 'Εμφάνιση πλαϊνής γραμμής',
    toggleSidebar: 'Εναλλαγή πλαϊνής γραμμής',
    removeName: 'Αφαίρεση ονόματος',
    exportSuccess: 'Το αντίγραφο ασφαλείας δημιουργήθηκε (Σελιδοδείκτες, Συμβάντα & Υπενθυμίσεις Ημερολογίου, Εργασίες, Σημειώσεις, Ρυθμίσεις & Ταπετσαρίες).',
    exportFailed: 'Αποτυχία εξαγωγής του αρχείου αντιγράφου ασφαλείας.',
    aboutPrivacyTitle: 'Μηδενική συλλογή δεδομένων & Τοπικό απόρρητο',
    aboutPrivacyBody: 'Το GeekTabs δεν συλλέγει, δεν παρακολουθεί και δεν πωλεί τη δραστηριότητα περιήγησης, τις αναζητήσεις, τις σημειώσεις, τις εργασίες, τους σελιδοδείκτες, τα συμβάντα ή τις ρυθμίσεις σας. Όλα παραμένουν τοπικά στον περιηγητή σας εκτός αν επιλέξετε προαιρετική σύνδεση για ιδιωτικό αντίγραφο στο cloud.',
  },
  Belgum: {
    preferences: 'Voorkeuren',
    closeNav: 'Navigatie sluiten',
    hideSidebar: 'Zijbalk verbergen',
    showSidebar: 'Zijbalk tonen',
    toggleSidebar: 'Zijbalk wisselen',
    removeName: 'Naam verwijderen',
    exportSuccess: 'Back-up aangemaakt (Bladwijzers, Kalenderafspraken & Herinneringen, Taken, Notities, Instellingen & Achtergronden).',
    exportFailed: 'Exporteren van het back-upbestand is mislukt.',
    aboutPrivacyTitle: 'Geen gegevensverzameling & lokale privacy',
    aboutPrivacyBody: 'GeekTabs verzamelt, volgt of verkoopt uw surfgedrag, zoekopdrachten, notities, taken, bladwijzers, afspraken of persoonlijke instellingen niet. Alles blijft lokaal in uw browser bewaard, tenzij u optioneel inlogt voor privé cloudback-up.',
  },
};

interface SettingsDropdownOption {
  value: string;
  label: string;
  nativeLabel?: string;
}

interface SettingsDropdownProps {
  value: string;
  onChange: (val: string) => void;
  options: SettingsDropdownOption[];
  isDarkGlass: boolean;
}

function SettingsDropdown({ value, onChange, options, isDarkGlass }: SettingsDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative w-full max-w-xs select-none">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`settings-dropdown w-full flex items-center justify-between rounded-xl px-4 py-2.5 min-h-[44px] lg:min-h-0 font-semibold text-sm transition-all outline-none cursor-pointer text-left bg-neutral-100 hover:bg-neutral-200/70 border border-neutral-300 text-slate-900 shadow-sm ${isOpen ? 'ring-2 ring-indigo-500 border-transparent' : ''}`}
      >
        <span className="truncate pr-2 text-slate-900">
          {selectedOption?.nativeLabel
            ? `${selectedOption.nativeLabel} (${selectedOption.label})`
            : selectedOption?.label}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform duration-200 text-neutral-600 ${isOpen ? 'rotate-180 text-indigo-500 opacity-100' : 'opacity-70'}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="settings-dropdown-menu absolute left-0 right-0 top-full mt-2 z-50 max-h-64 overflow-y-auto rounded-2xl p-1.5 shadow-xl focus:outline-none bg-white border border-neutral-200 text-slate-900"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 lg:py-2 rounded-xl transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'settings-option-selected bg-indigo-500 text-white'
                      : 'text-slate-800 hover:bg-black/5 hover:text-black'
                  }`}
                >
                  <div className="flex flex-col min-w-0">
                    <span className={`truncate text-sm leading-tight ${isSelected ? 'font-bold' : 'font-semibold'}`}>
                      {opt.nativeLabel || opt.label}
                    </span>
                    {opt.nativeLabel && (
                      <span
                        className={`truncate text-xs font-medium leading-tight mt-0.5 ${
                          isSelected ? 'text-white/85' : 'text-slate-500'
                        }`}
                      >
                        {opt.label}
                      </span>
                    )}
                  </div>
                  {isSelected && (
                    <Check
                      size={16}
                      className="text-white shrink-0 ml-2"
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SettingsTab({
  currentTheme,
  setTheme,
  isDarkMode,
  customWallpapers,
  setCustomWallpapers,
  language,
  setLanguage,
  cardBgMode,
  setCardBgMode,
  textColor,
  setTextColor,
  initialTab
}: SettingsTabProps) {
  const [internalTextColor, setInternalTextColor] = useLocalStorage('GeekTabs-text-color', 'default');
  const activeTextColor = textColor ?? internalTextColor;
  const handleSetTextColor = setTextColor ?? setInternalTextColor;

  const getGreetingByTime = (): string => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return t(language, 'good_morning');
    } else if (hour >= 12 && hour < 18) {
      return t(language, 'good_afternoon');
    } else {
      return t(language, 'good_evening');
    }
  };

  const [activeTab, setActiveTab] = useState<'general' | 'color' | 'wallpaper' | 'text' | 'browser' | 'download' | 'weather' | 'about'>(initialTab || 'general');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      preloadWallpaperThumbnails(defaultWallpapersData as Array<{ url: string; mediaType?: string }>);
    }, 80);
    return () => window.clearTimeout(timer);
  }, []);
  const [pageName, setPageName] = useLocalStorage('GeekTabs-page-name', '');
  const [localName, setLocalName] = useState(() => {
    const initial = pageName && pageName !== 'have a good day' ? pageName : getGreetingByTime();
    if (initial === 'Good morning') return 'Good Morning';
    if (initial === 'Good afternoon') return 'Good Afternoon';
    if (initial === 'Good evening') return 'Good Evening';
    if (initial === 'Buenos días') return 'Buenos Días';
    if (initial === 'Buenas tardes') return 'Buenas Tardes';
    if (initial === 'Buenas noches') return 'Buenas Noches';
    return initial;
  });
  const [saved, setSaved] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isBackupBusy, setIsBackupBusy] = useState(false);

  useEffect(() => {
    if (pageName === 'Good morning') setPageName('Good Morning');
    else if (pageName === 'Good afternoon') setPageName('Good Afternoon');
    else if (pageName === 'Good evening') setPageName('Good Evening');
    else if (pageName === 'Buenos días') setPageName('Buenos Días');
    else if (pageName === 'Buenas tardes') setPageName('Buenas Tardes');
    else if (pageName === 'Buenas noches') setPageName('Buenas Noches');
  }, [pageName, setPageName]);

  const tData = SETTINGS_T[language] || SETTINGS_T['English'];
  const extraT = SETTINGS_EXTRA_T[language] || SETTINGS_EXTRA_T['English'];
  const at = getAuthStrings(language);
  const isDarkGlass = cardBgMode === 'dark-glass';

  const languageOptions: SettingsDropdownOption[] = LANGUAGE_OPTIONS;

  const cardStyleOptions: SettingsDropdownOption[] = [
    { value: 'white', label: tData.whiteBg },
    { value: 'dark', label: tData.darkBg },
    { value: 'dark-glass', label: tData.darkGlass },
  ];

  const handleSave = () => {
    setPageName(localName);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const { user, openAuthModal, syncNow, restoreFromCloud } = useAuth();
  const [cloudActionMsg, setCloudActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);

  const handleDelete = () => {
    const defaultGreeting = getGreetingByTime();
    setLocalName(defaultGreeting);
    setPageName('');
  };

  const parseLocalStorageJson = (key: string) => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const handleExportData = async () => {
    try {
      setIsBackupBusy(true);
      setBackupFeedback(null);

      const [userWallpapers, workspaceSnapshot] = await Promise.all([
        getAllUserWallpapers(),
        readWorkspaceSnapshotForExport(),
      ]);

      const exportObj = {
        appName: "GeekTabs",
        backupVersion: 2,
        exportedAt: new Date().toISOString(),
        bookmarks: parseLocalStorageJson('GeekTabs-link-categories'),
        calendar: {
          events: parseLocalStorageJson('GeekTabs-events'),
          country1Mode: parseLocalStorageJson('GeekTabs-cal-country1-mode'),
          country1: parseLocalStorageJson('GeekTabs-cal-country1'),
          country2: parseLocalStorageJson('GeekTabs-cal-country2-v3'),
          calendarCountry: parseLocalStorageJson('GeekTabs-cal-country-v4'),
        },
        todo: workspaceSnapshot['GeekTabs-tasks'] ?? parseLocalStorageJson('GeekTabs-tasks'),
        todoSections: workspaceSnapshot['GeekTabs-todo-sections'] ?? parseLocalStorageJson('GeekTabs-todo-sections'),
        notes: {
          sections: workspaceSnapshot['GeekTabs-one-sections'] ?? parseLocalStorageJson('GeekTabs-one-sections'),
          notes: workspaceSnapshot['GeekTabs-one-notes'] ?? parseLocalStorageJson('GeekTabs-one-notes'),
          activeSectionId: workspaceSnapshot['GeekTabs-one-active-section'] ?? parseLocalStorageJson('GeekTabs-one-active-section'),
          activeNoteId: workspaceSnapshot['GeekTabs-one-active-note'] ?? parseLocalStorageJson('GeekTabs-one-active-note'),
        },
        settings: {
          theme: parseLocalStorageJson('GeekTabs-theme'),
          isDarkMode: parseLocalStorageJson('GeekTabs-dark-mode'),
          cardBgMode: parseLocalStorageJson('GeekTabs-card-bg-mode'),
          textColor: parseLocalStorageJson('GeekTabs-text-color'),
          pageName: parseLocalStorageJson('GeekTabs-page-name'),
          language: parseLocalStorageJson('GeekTabs-language'),
          searchEngine: parseLocalStorageJson('GeekTabs-search-engine'),
          deletedDefaultWallpapers: parseLocalStorageJson('GeekTabs-deleted-default-wallpapers'),
          weatherTempUnit: parseLocalStorageJson('GeekTabs-weather-temp-unit'),
          weatherForecastMode: parseLocalStorageJson('GeekTabs-weather-forecast-mode'),
          weatherLocation: parseLocalStorageJson('GeekTabs-location'),
          weatherInputs: parseLocalStorageJson('GeekTabs-weather-inputs'),
        },
        wallpapers: userWallpapers,
      };

      const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
      const blobUrl = URL.createObjectURL(blob);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", blobUrl);
      downloadAnchor.setAttribute("download", `GeekTabs_Backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);

      setBackupFeedback({
        type: 'success',
        message: extraT.exportSuccess,
      });
    } catch (e) {
      console.error("Export failed", e);
      setBackupFeedback({
        type: 'error',
        message: extraT.exportFailed,
      });
    } finally {
      setIsBackupBusy(false);
    }
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 30 * 1024 * 1024) {
      setBackupFeedback({
        type: 'error',
        message: tData.invalidBackup,
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setIsBackupBusy(true);
        setBackupFeedback(null);
        const rawObj = JSON.parse(event.target?.result as string);
        const importObj = sanitizeBackupImportPayload(rawObj);
        if (importObj) {
          // 1. Bookmarks (URL protocols strictly restricted to http/https)
          if (importObj.bookmarks !== null) {
            localStorage.setItem('GeekTabs-link-categories', JSON.stringify(importObj.bookmarks));
          }

          // 2. Calendar (Events & Reminders + Region Settings)
          if (importObj.calendar) {
            if (importObj.calendar.events !== null) {
              localStorage.setItem('GeekTabs-events', JSON.stringify(importObj.calendar.events));
            }
            if (importObj.calendar.country1Mode !== null) {
              localStorage.setItem('GeekTabs-cal-country1-mode', JSON.stringify(importObj.calendar.country1Mode));
            }
            if (importObj.calendar.country1 !== null) {
              localStorage.setItem('GeekTabs-cal-country1', JSON.stringify(importObj.calendar.country1));
            }
            if (importObj.calendar.country2 !== null) {
              localStorage.setItem('GeekTabs-cal-country2-v3', JSON.stringify(importObj.calendar.country2));
            }
            if (importObj.calendar.calendarCountry !== null) {
              localStorage.setItem('GeekTabs-cal-country-v4', JSON.stringify(importObj.calendar.calendarCountry));
            }
          }

          // 3. To-Do & Notes (persist to both localStorage and durable storage layers)
          const workspaceImportPatch: Partial<Record<WorkspaceStorageKey, unknown>> = {};
          if (importObj.todo !== null) {
            workspaceImportPatch['GeekTabs-tasks'] = importObj.todo;
            workspaceImportPatch['GeekTabs-todo-seeded'] = true;
          }
          if (importObj.todoSections !== null) {
            workspaceImportPatch['GeekTabs-todo-sections'] = importObj.todoSections;
          }
          if (importObj.notes?.sections !== null && importObj.notes?.sections !== undefined) {
            workspaceImportPatch['GeekTabs-one-sections'] = importObj.notes.sections;
          }
          if (importObj.notes?.notes !== null && importObj.notes?.notes !== undefined) {
            workspaceImportPatch['GeekTabs-one-notes'] = importObj.notes.notes;
          }
          if (importObj.notes?.activeSectionId !== null && importObj.notes?.activeSectionId !== undefined) {
            workspaceImportPatch['GeekTabs-one-active-section'] = importObj.notes.activeSectionId;
          }
          if (importObj.notes?.activeNoteId !== null && importObj.notes?.activeNoteId !== undefined) {
            workspaceImportPatch['GeekTabs-one-active-note'] = importObj.notes.activeNoteId;
          }
          if (Object.keys(workspaceImportPatch).length > 0) {
            await saveWorkspaceBatch(workspaceImportPatch);
          }

          // 5. Settings & Wallpapers
          if (importObj.settings) {
            const s = importObj.settings;
            if (s.theme !== null) localStorage.setItem('GeekTabs-theme', JSON.stringify(s.theme));
            if (s.isDarkMode !== null) localStorage.setItem('GeekTabs-dark-mode', JSON.stringify(s.isDarkMode));
            if (s.cardBgMode !== null) localStorage.setItem('GeekTabs-card-bg-mode', JSON.stringify(s.cardBgMode));
            if (s.textColor !== null) localStorage.setItem('GeekTabs-text-color', JSON.stringify(s.textColor));
            if (s.pageName !== null) localStorage.setItem('GeekTabs-page-name', JSON.stringify(s.pageName));
            if (s.language !== null) localStorage.setItem('GeekTabs-language', JSON.stringify(s.language));
            if (s.searchEngine !== null) localStorage.setItem('GeekTabs-search-engine', JSON.stringify(s.searchEngine));
            if (s.deletedDefaultWallpapers !== null) {
              localStorage.setItem('GeekTabs-deleted-default-wallpapers', JSON.stringify(s.deletedDefaultWallpapers));
            }
            if (s.weatherTempUnit !== null) {
              localStorage.setItem('GeekTabs-weather-temp-unit', JSON.stringify(s.weatherTempUnit));
            }
            if (s.weatherForecastMode !== null) {
              localStorage.setItem('GeekTabs-weather-forecast-mode', JSON.stringify(s.weatherForecastMode));
            }
            if (s.weatherLocation !== null) {
              localStorage.setItem('GeekTabs-location', JSON.stringify(s.weatherLocation));
            }
            if (s.weatherInputs !== null) {
              localStorage.setItem('GeekTabs-weather-inputs', JSON.stringify(s.weatherInputs));
            }
          }

          if (importObj.wallpapers !== null) {
            await replaceAllUserWallpapers(importObj.wallpapers);
          }

          setBackupFeedback({
            type: 'success',
            message: tData.restoreSuccess,
          });
          window.setTimeout(() => {
            window.location.reload();
          }, 800);
        } else {
          setBackupFeedback({
            type: 'error',
            message: tData.invalidBackup,
          });
        }
      } catch (err) {
        console.error(err);
        setBackupFeedback({
          type: 'error',
          message: tData.failParse,
        });
      } finally {
        setIsBackupBusy(false);
      }
    };
    reader.readAsText(file);
  };

  const handleResetToDefault = async () => {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('GeekTabs-') || key.startsWith('tabgy-'))) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    localStorage.removeItem('GeekTabs-theme');
    localStorage.removeItem('GeekTabs-dark-mode');
    await clearWorkspaceDurableStorage();
    
    setShowResetConfirm(false);
    window.location.reload();
  };

  const navItems = [
    { id: 'general' as const, label: t(language, 'general'), icon: Layout },
    { id: 'color' as const, label: t(language, 'color'), icon: Palette },
    { id: 'wallpaper' as const, label: t(language, 'wallpaper'), icon: ImageIcon },
    { id: 'text' as const, label: t(language, 'text'), icon: Type },
    { id: 'browser' as const, label: t(language, 'browser'), icon: Compass },
    { id: 'download' as const, label: t(language, 'download_app'), icon: Download },
    { id: 'weather' as const, label: t(language, 'weather'), icon: CloudSun },
    { id: 'about' as const, label: t(language, 'about_us'), icon: Info },
  ];

  const currentNav = navItems.find(i => i.id === activeTab) || navItems[0];
  const CurrentIcon = currentNav.icon;

  return (
    <div className="settings-tab-card w-full min-h-[calc(100vh-3.5rem)] flex-1 flex flex-row relative z-10 bg-white/85 dark:bg-[#0c1017]/85 text-slate-800 dark:text-slate-100">
      
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed top-14 inset-x-0 bottom-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* LEFT SIDEBAR (Gemini Chat Style with Hide/Show) */}
      <aside
        className={`fixed top-14 bottom-0 left-0 z-50 md:sticky md:top-14 md:bottom-auto md:self-start md:h-[calc(100vh-3.5rem)] transition-[transform,width] duration-300 ease-in-out shrink-0 flex flex-col border-black/10 dark:border-white/10 bg-white/95 dark:bg-[#0e131d]/95 md:bg-black/[0.02] md:dark:bg-black/30 backdrop-blur-2xl ${
          mobileSidebarOpen
            ? 'w-72 sm:w-80 translate-x-0 shadow-2xl border-r'
            : sidebarOpen
              ? 'w-72 sm:w-80 -translate-x-full md:translate-x-0 md:w-60 lg:w-80 border-r opacity-100'
              : 'w-0 -translate-x-full md:translate-x-0 md:w-0 border-r-0 opacity-0 overflow-hidden pointer-events-none'
        }`}
      >
        {/* Top of Sidebar - Preferences title aligned with right header's divider line */}
        <div className="h-16 px-4 sm:px-5 border-b border-black/10 dark:border-white/10 flex items-center justify-between shrink-0">
          <span className="text-base sm:text-lg font-black uppercase tracking-wider text-slate-700 dark:text-white truncate">
            {extraT.preferences}
          </span>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
            title={extraT.closeNav}
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Items (Pill Buttons) - positioned under the top header line */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin">
          {navItems.map((item) => {
            const IconComp = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileSidebarOpen(false);
                  window.scrollTo(0, 0);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 lg:py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer select-none text-left ${
                  isActive
                    ? 'settings-nav-active-btn bg-indigo-500 hover:bg-indigo-600 !text-white text-white shadow-sm shadow-indigo-500/25'
                    : 'text-slate-700 dark:text-white/70 hover:bg-black/5 dark:hover:bg-white/5 hover:text-indigo-600 dark:hover:text-white'
                }`}
                style={isActive ? { color: '#ffffff' } : undefined}
              >
                <IconComp
                  size={16}
                  className={`shrink-0 ${isActive ? 'text-white' : 'opacity-70'}`}
                  style={isActive ? { stroke: '#ffffff', color: '#ffffff' } : undefined}
                />
                <span
                  className={`truncate ${isActive ? '!text-white text-white font-bold' : ''}`}
                  style={isActive ? { color: '#ffffff', WebkitTextFillColor: '#ffffff' } : undefined}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-black/10 dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-white/45 flex items-center justify-between select-none">
          <span className="text-[11px] uppercase tracking-wider font-bold">
            {(LANGUAGE_OPTIONS.find((o) => o.value === language)?.nativeLabel) || language}
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/5">
            {cardBgMode === 'dark' ? tData.darkBg : cardBgMode === 'dark-glass' ? tData.darkGlass : tData.whiteBg}
          </span>
        </div>
      </aside>

      {/* RIGHT CONTENT PANE - Always Pure Solid White */}
      <div className="flex-1 flex flex-col min-h-[calc(100vh-3.5rem)] min-w-0 bg-white text-slate-900">
        
        {/* Workspace Top Header Bar */}
        <header className="sticky top-14 z-20 h-16 px-4 sm:px-6 lg:px-8 border-b border-black/10 flex items-center justify-between shrink-0 bg-white">
          {/* Left: Sidebar Toggle Button (Hide / Show - same as Notes page) */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 768) {
                  setMobileSidebarOpen(prev => !prev);
                } else {
                  setSidebarOpen(prev => !prev);
                }
              }}
              className="p-2.5 min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 rounded-xl hover:bg-black/5 text-slate-700 transition-colors cursor-pointer flex items-center justify-center border border-transparent hover:border-black/5"
              title={sidebarOpen ? extraT.hideSidebar : extraT.showSidebar}
              aria-label={extraT.toggleSidebar}
            >
              {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeft size={20} />}
            </button>
          </div>

          {/* Centered preference title at top */}
          <div className="flex items-center justify-center gap-2">
            <CurrentIcon size={18} className="text-[#5438dc] shrink-0" />
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate">
              {currentNav.label}
            </h2>
          </div>

          <div className="flex items-center justify-end min-w-[40px]">
            {saved ? (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-bold border border-emerald-500/20">
                <Check size={14} />
                <span>{tData.saved}</span>
              </div>
            ) : (
              <div className="w-10 pointer-events-none" />
            )}
          </div>
        </header>

        {/* Main Settings Content Area - Always Pure Solid White */}
        <main className="flex-1 px-4 sm:px-6 md:px-6 lg:px-16 py-6 sm:py-8 bg-white text-slate-900">
          <div className="max-w-6xl mx-auto space-y-8">
            <AnimatePresence mode="wait">
              {activeTab === 'general' && (
                <motion.div
                  key="general"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="max-w-4xl mx-auto"
                >
                  <div className="mb-6 sm:mb-10 flex flex-col items-center text-center">
                    <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2 sm:mb-3">
                      {tData.generalSettings}
                    </h2>
                    <p className="text-slate-500 font-bold uppercase tracking-[0.25em] text-[10px]">
                      {tData.managePreferences}
                    </p>
                  </div>

                  {/* Webcard Container - matches TextTab webcard design & reference layout */}
                  <div
                    className="rounded-2xl sm:rounded-[2rem] p-4 sm:p-6 md:p-8 flex flex-col transition-all duration-300 border w-full max-w-full text-slate-900"
                    style={{
                      background: '#ffffff',
                      borderColor: 'rgba(0, 0, 0, 0.08)',
                      boxShadow: '0 4px 6px rgba(60,64,67,0.1), 0 16px 40px rgba(60,64,67,0.06)',
                    }}
                  >
                    {/* Card Header Bar */}
                    <div className="flex items-center gap-3.5 border-b border-black/10 pb-5">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center border bg-indigo-50 border-indigo-100 text-indigo-600 shrink-0">
                        <SettingsIcon size={18} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                          {tData.generalSettings}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                          {tData.managePreferences}
                        </p>
                      </div>
                    </div>

                    {/* Settings Rows */}
                    <div className="divide-y divide-slate-200/75">
                      {/* Row 1: Custom Board Name */}
                      <div className="py-5 sm:py-6 flex flex-col gap-3.5 text-left">
                        <div className="w-full min-w-0">
                          <label className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                            <Type size={15} className="text-indigo-600 shrink-0" />
                            <span>{tData.customBoardName}</span>
                          </label>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed w-full">
                            {tData.boardNameDesc}
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full">
                          <input
                            type="text"
                            value={localName}
                            onChange={(e) => setLocalName(e.target.value)}
                            className="settings-input flex-1 min-w-0 bg-neutral-100 border border-neutral-300 rounded-xl px-3.5 py-2.5 min-h-[44px] lg:min-h-0 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-base sm:text-sm font-semibold transition-all shadow-xs"
                            placeholder={`${tData.defaultPlaceholder}${getGreetingByTime()}`}
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={handleSave}
                              className="flex-1 sm:flex-initial px-4 py-2.5 min-h-[44px] lg:min-h-0 bg-indigo-500 hover:bg-indigo-600 !text-white text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                              style={{ color: '#ffffff' }}
                            >
                              {saved ? (
                                <>
                                  <Check size={14} className="!text-white text-white" style={{ color: '#ffffff', stroke: '#ffffff' }} />
                                  {tData.saved}
                                </>
                              ) : (
                                tData.save
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={handleDelete}
                              className="p-2.5 min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 bg-red-100 hover:bg-red-200 text-red-600 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0"
                              title={extraT.removeName}
                              aria-label={extraT.removeName}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Row 2: Language Selection */}
                      <div className="py-5 sm:py-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-left">
                        <div className="w-full lg:flex-1 min-w-0 lg:pr-6">
                          <label className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                            <Globe size={15} className="text-indigo-600 shrink-0" />
                            <span>{tData.languageSelection}</span>
                          </label>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-md sm:max-w-none lg:max-w-md">
                            {tData.langDesc}
                          </p>
                        </div>

                        <div className="w-full sm:w-60 shrink-0">
                          <SettingsDropdown
                            value={language}
                            onChange={setLanguage}
                            options={languageOptions}
                            isDarkGlass={isDarkGlass}
                          />
                        </div>
                      </div>

                      {/* Row 3: Card Background Style */}
                      <div className="py-5 sm:py-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-left">
                        <div className="w-full lg:flex-1 min-w-0 lg:pr-6">
                          <label className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                            <Layout size={15} className="text-indigo-600 shrink-0" />
                            <span>{tData.cardStyle}</span>
                          </label>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-md sm:max-w-none lg:max-w-md">
                            {tData.cardDesc}
                          </p>
                        </div>

                        <div className="w-full sm:w-60 shrink-0">
                          <SettingsDropdown
                            value={cardBgMode}
                            onChange={(val) => setCardBgMode(val as 'white' | 'dark' | 'dark-glass')}
                            options={cardStyleOptions}
                            isDarkGlass={isDarkGlass}
                          />
                        </div>
                      </div>

                      {/* Row 4: Cloud Account & Auto-Backup */}
                      <div className="py-5 sm:py-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-left">
                        <div className="w-full lg:flex-1 min-w-0 lg:pr-6">
                          <label className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                            <Cloud size={15} className="text-indigo-600 shrink-0" />
                            <span>{at.settingsCloudTitle}</span>
                          </label>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-md sm:max-w-none lg:max-w-md">
                            {at.settingsCloudDesc}
                          </p>
                          {user && !user.emailVerified && (
                            <p className="text-xs font-semibold text-amber-600 mt-1.5">
                              {`${at.settingsPendingPrefix} ${user.email || ''}`}
                            </p>
                          )}
                          {user && user.emailVerified && (
                            <p className="text-xs font-semibold text-slate-700 mt-1.5">
                              {user.email}
                            </p>
                          )}
                          {cloudActionMsg && (
                            <p className={`mt-1.5 max-w-full break-words [overflow-wrap:anywhere] text-xs font-semibold ${cloudActionMsg.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>
                              {cloudActionMsg.text}
                            </p>
                          )}
                        </div>

                        <div className="w-full lg:w-auto shrink-0 flex flex-col sm:flex-row flex-wrap lg:justify-end gap-2">
                          {!user ? (
                            <button
                              type="button"
                              onClick={openAuthModal}
                              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] lg:min-h-0 bg-indigo-500 hover:bg-indigo-600 !text-white text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                              style={{ color: '#ffffff' }}
                            >
                              <UserIcon size={14} className="!text-white text-white shrink-0" style={{ color: '#ffffff', stroke: '#ffffff' }} />
                              <span className="!text-white text-white font-bold" style={{ color: '#ffffff' }}>
                                {at.settingsEnableBtn}
                              </span>
                            </button>
                          ) : !user.emailVerified ? (
                            <button
                              type="button"
                              onClick={openAuthModal}
                              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] lg:min-h-0 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                              style={{ color: '#ffffff' }}
                            >
                              {at.settingsCompleteVerify}
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={cloudBusy}
                                onClick={async () => {
                                  setCloudBusy(true);
                                  setCloudActionMsg(null);
                                  try {
                                    await syncNow();
                                    setCloudActionMsg({
                                      type: 'success',
                                      text: at.settingsBackedUp,
                                    });
                                  } catch (err) {
                                    setCloudActionMsg({
                                      type: 'error',
                                      text: formatAuthError(err, at, language),
                                    });
                                  } finally {
                                    setCloudBusy(false);
                                  }
                                }}
                                className="w-full sm:w-auto px-3.5 py-2.5 min-h-[44px] lg:min-h-0 bg-indigo-500 hover:bg-indigo-600 !text-white text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60 whitespace-nowrap shrink-0"
                                style={{ color: '#ffffff' }}
                              >
                                <UploadCloud size={14} className="!text-white text-white" style={{ color: '#ffffff', stroke: '#ffffff' }} />
                                <span className="!text-white text-white" style={{ color: '#ffffff' }}>
                                  {at.backupNowBtn}
                                </span>
                              </button>

                              <button
                                type="button"
                                disabled={cloudBusy}
                                onClick={async () => {
                                  setCloudBusy(true);
                                  setCloudActionMsg(null);
                                  try {
                                    const ok = await restoreFromCloud();
                                    setCloudActionMsg(
                                      ok
                                        ? { type: 'success', text: at.settingsRestored }
                                        : { type: 'error', text: at.settingsNoBackup }
                                    );
                                  } catch (err) {
                                    setCloudActionMsg({
                                      type: 'error',
                                      text: formatAuthError(err, at, language),
                                    });
                                  } finally {
                                    setCloudBusy(false);
                                  }
                                }}
                                className="w-full sm:w-auto px-3.5 py-2.5 min-h-[44px] lg:min-h-0 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-slate-800 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60 whitespace-nowrap shrink-0"
                              >
                                <DownloadCloud size={14} />
                                {at.restoreCloudBtn}
                              </button>

                              <button
                                type="button"
                                onClick={openAuthModal}
                                className="w-full sm:w-auto px-3.5 py-2.5 min-h-[44px] lg:min-h-0 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-slate-800 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                              >
                                <UserIcon size={14} />
                                {at.settingsManageAccount}
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Row 5: Export & Import (Restore) Section */}
                      <div className="py-5 sm:py-6 flex flex-col gap-3.5 text-left">
                        <div className="w-full min-w-0">
                          <label className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                            <Download size={15} className="text-indigo-600 shrink-0" />
                            <span>{tData.dataBackup}</span>
                          </label>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed w-full">
                            {tData.dataDesc}
                          </p>
                          {backupFeedback && (
                            <p
                              className={`mt-1.5 text-xs font-semibold ${
                                backupFeedback.type === 'success' ? 'text-emerald-600' : 'text-red-600'
                              }`}
                            >
                              {backupFeedback.message}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 w-full">
                          <button
                            type="button"
                            onClick={handleExportData}
                            disabled={isBackupBusy}
                            className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] lg:min-h-0 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-slate-800 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-60 whitespace-nowrap shrink-0"
                          >
                            <Download size={14} />
                            {tData.exportBackup}
                          </button>

                          <label
                            className="settings-backup-import-btn w-full sm:w-auto px-4 py-2.5 min-h-[44px] lg:min-h-0 bg-indigo-500 hover:bg-indigo-600 !text-white text-white border border-transparent rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs select-none whitespace-nowrap shrink-0"
                            style={{ color: '#ffffff' }}
                          >
                            <RotateCcw size={14} className="!text-white text-white shrink-0" style={{ color: '#ffffff', stroke: '#ffffff' }} />
                            <span className="!text-white text-white font-bold" style={{ color: '#ffffff' }}>
                              {tData.importBackup}
                            </span>
                            <input
                              type="file"
                              accept=".json"
                              onChange={handleImportData}
                              disabled={isBackupBusy}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Row 6: Reset to Default Section */}
                      <div className="pt-5 sm:pt-6 pb-1 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-left">
                        <div className="w-full lg:flex-1 min-w-0 lg:pr-6">
                          <label className="text-sm font-semibold text-red-600 flex items-center gap-2">
                            <RotateCcw size={15} className="shrink-0" />
                            <span>{tData.resetTitle}</span>
                          </label>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-md sm:max-w-none lg:max-w-md">
                            {tData.resetDesc}
                          </p>
                        </div>

                        <div className="w-full lg:w-auto shrink-0">
                          <button
                            type="button"
                            onClick={() => setShowResetConfirm(true)}
                            className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] lg:min-h-0 bg-red-100 hover:bg-red-200 text-red-600 border border-red-200/50 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs whitespace-nowrap shrink-0"
                          >
                            <RotateCcw size={14} />
                            {tData.resetButton}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'color' && (
                <motion.div
                  key="color"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <ThemesTab
                    currentTheme={currentTheme}
                    setTheme={setTheme}
                    isDarkMode={isDarkMode}
                    language={language}
                    cardBgMode={cardBgMode}
                  />
                </motion.div>
              )}

              {activeTab === 'wallpaper' && (
                <motion.div
                  key="wallpaper"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <WallpapersTab
                    customWallpapers={customWallpapers}
                    setCustomWallpapers={setCustomWallpapers}
                    currentTheme={currentTheme}
                    setTheme={setTheme}
                    isDarkMode={isDarkMode}
                    language={language}
                    cardBgMode={cardBgMode}
                  />
                </motion.div>
              )}

              {activeTab === 'text' && (
                <motion.div
                  key="text"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <TextTab
                    textColor={activeTextColor}
                    setTextColor={handleSetTextColor}
                    currentTheme={currentTheme}
                    isDarkMode={isDarkMode}
                    language={language}
                    cardBgMode={cardBgMode}
                  />
                </motion.div>
              )}

              {activeTab === 'browser' && (
                <motion.div
                  key="browser"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <BrowserTab language={language} />
                </motion.div>
              )}

              {activeTab === 'download' && (
                <motion.div
                  key="download"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <DownloadAppTab language={language} />
                </motion.div>
              )}

              {activeTab === 'weather' && (
                <motion.div
                  key="weather"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <WeatherSettingsTab language={language} />
                </motion.div>
              )}

              {activeTab === 'about' && (
                <motion.div
                  key="about"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="mb-6 sm:mb-10 flex flex-col items-center text-center">
                    <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                      {tData.aboutDesc}
                    </h2>
                  </div>

                  <div className="space-y-6 max-w-3xl mx-auto divide-y divide-black/5 text-center">
                    <div className="py-4">
                      <h3 className="text-lg font-bold text-slate-900 mb-3">
                        {tData.aboutWelcome}
                      </h3>
                      <p className="text-slate-700 text-sm leading-relaxed mb-4">
                        {tData.aboutText1}
                      </p>
                      <p className="text-slate-700 text-sm leading-relaxed">
                        {tData.aboutText2}
                      </p>
                    </div>
                    <div className="py-5 space-y-2.5 text-center">
                      <h3 className="text-base font-bold text-slate-900 flex items-center justify-center gap-2">
                        <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                        <span>{extraT.aboutPrivacyTitle}</span>
                      </h3>
                      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                        {extraT.aboutPrivacyBody}
                      </p>
                    </div>
                    <div className="py-5 space-y-4 text-left">
                      <h3 className="text-base font-bold text-slate-900 flex items-center justify-center gap-2 text-center">
                        <Cloud size={16} className="text-indigo-500 shrink-0" />
                        <span>{at.aboutCloudTitle}</span>
                      </h3>
                      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed text-center">
                        {at.aboutCloudIntro}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div className="p-4 sm:p-5 rounded-2xl bg-black/5 border border-black/5 space-y-2.5">
                          <h4 className="text-sm sm:text-base font-bold text-slate-900">{at.aboutCloudMethodsTitle}</h4>
                          <ul className="space-y-2 text-sm sm:text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                            {at.aboutCloudMethods.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-4 sm:p-5 rounded-2xl bg-black/5 border border-black/5 space-y-2.5">
                          <h4 className="text-sm sm:text-base font-bold text-slate-900">{at.aboutCloudBenefitsTitle}</h4>
                          <ul className="space-y-2 text-sm sm:text-[15px] leading-relaxed text-slate-700 list-disc pl-5">
                            {at.aboutCloudBenefits.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="pt-2 flex justify-center">
                        <button
                          type="button"
                          onClick={openAuthModal}
                          className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 !text-white text-white text-xs font-bold uppercase tracking-wider cursor-pointer shadow-xs"
                          style={{ color: '#ffffff' }}
                        >
                          {user ? at.aboutCloudManageCta : at.aboutCloudCta}
                        </button>
                      </div>
                    </div>
                    <div className="pt-6">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                        {tData.supportContact}
                      </p>
                      <a href="mailto:support@geektabs.com" className="text-indigo-500 hover:underline font-bold text-sm">
                        support@geektabs.com
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      <ConfirmModal
        isOpen={showResetConfirm}
        title={tData.modalTitle}
        message={tData.modalMessage}
        confirmText={tData.modalConfirm}
        cancelText={tData.modalCancel}
        onConfirm={handleResetToDefault}
        onCancel={() => setShowResetConfirm(false)}
      />
    </div>
  );
}

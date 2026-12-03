export interface AuthStrings {
  navSignIn: string;
  navSignInTitle: string;
  navAccountTitle: string;
  titleSignedOut: string;
  subtitleSignedOut: string;
  continueGoogle: string;
  orEmail: string;
  tabSignIn: string;
  tabRegister: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  forgotPassword: string;
  resetTitle: string;
  resetDesc: string;
  sendResetBtn: string;
  backToSignIn: string;
  signInBtn: string;
  registerBtn: string;
  verifyTitle: string;
  verifyDesc: string;
  verifiedRefreshBtn: string;
  resendVerifyBtn: string;
  verifySentNotice: string;
  notVerifiedYet: string;
  resetSentNotice: string;
  titleSignedIn: string;
  privacyNote: string;
  syncedDomains: string;
  statusSynced: string;
  statusSyncing: string;
  statusError: string;
  lastSyncedLabel: string;
  neverSynced: string;
  backupNowBtn: string;
  restoreCloudBtn: string;
  signOutBtn: string;
  backupNowSuccess: string;
  restoreSuccess: string;
  noCloudBackupFound: string;
  closeLabel: string;
  errPopupClosed: string;
  errPopupBlocked: string;
  errInvalidCred: string;
  errEmailInUse: string;
  errWeakPassword: string;
  errInvalidEmail: string;
  errTooMany: string;
  errNotAllowed: string;
  settingsCloudTitle: string;
  settingsCloudDesc: string;
  settingsEnableBtn: string;
  settingsPendingPrefix: string;
  settingsCompleteVerify: string;
  settingsManageAccount: string;
  settingsBackedUp: string;
  settingsRestored: string;
  settingsNoBackup: string;
  aboutCloudTitle: string;
  aboutCloudIntro: string;
  aboutCloudMethodsTitle: string;
  aboutCloudMethods: string[];
  aboutCloudBenefitsTitle: string;
  aboutCloudBenefits: string[];
  aboutCloudCta: string;
  aboutCloudManageCta: string;
}

const EN: AuthStrings = {
  navSignIn: 'Sign In',
  navSignInTitle: 'Sign In / Cloud Backup',
  navAccountTitle: 'Account',
  titleSignedOut: 'Cloud Account & Backup',
  subtitleSignedOut:
    'Sign in to automatically back up and sync your To-Do, Notes, Bookmarks, Calendar, and Settings privately across devices.',
  continueGoogle: 'Continue with Google',
  orEmail: 'or use email & password',
  tabSignIn: 'Sign In',
  tabRegister: 'Create Account',
  namePlaceholder: 'Display name (optional)',
  emailPlaceholder: 'Email address',
  passwordPlaceholder: 'Password (min. 6 characters)',
  forgotPassword: 'Forgot password?',
  resetTitle: 'Reset Password',
  resetDesc: 'Enter your email address and we will send you a password reset link.',
  sendResetBtn: 'Send Reset Link',
  backToSignIn: 'Back to Sign In',
  signInBtn: 'Sign In',
  registerBtn: 'Create Account',
  verifyTitle: 'Verify Your Email',
  verifyDesc:
    'To protect your private backup, please click the verification link sent to your email before cloud sync activates.',
  verifiedRefreshBtn: "I've Verified — Refresh",
  resendVerifyBtn: 'Resend Email',
  verifySentNotice: 'Verification email sent! Please check your inbox and spam folder.',
  notVerifiedYet: 'Email is not verified yet. Please click the link in your inbox first.',
  resetSentNotice: 'Password reset email sent! Check your inbox.',
  titleSignedIn: 'Private Cloud Backup',
  privacyNote: 'Your data is stored privately under your own account and is only readable by you.',
  syncedDomains: 'Auto-synced: To-Do • Notes • Bookmarks • Calendar • Settings',
  statusSynced: 'Cloud Backup Active',
  statusSyncing: 'Syncing...',
  statusError: 'Sync needs attention',
  lastSyncedLabel: 'Last synced',
  neverSynced: 'Just now',
  backupNowBtn: 'Sync Now',
  restoreCloudBtn: 'Restore from Cloud',
  signOutBtn: 'Sign Out',
  backupNowSuccess: 'All data backed up to cloud!',
  restoreSuccess: 'Cloud backup restored!',
  noCloudBackupFound: 'No cloud backup exists for this account yet.',
  closeLabel: 'Close',
  errPopupClosed: 'Sign-in popup was closed.',
  errPopupBlocked: 'Browser blocked the sign-in popup. Please allow popups and try again.',
  errInvalidCred: 'Incorrect email or password.',
  errEmailInUse: 'This email is already registered. Please sign in instead.',
  errWeakPassword: 'Password should be at least 6 characters.',
  errInvalidEmail: 'Please enter a valid email address.',
  errTooMany: 'Too many attempts. Please try again later.',
  errNotAllowed: 'Email/Password sign-in is not enabled in Firebase Console yet.',
  settingsCloudTitle: 'Cloud Account & Auto-Backup',
  settingsCloudDesc:
    'Sign in with Google or Email to automatically back up and sync your To-Do, Notes, Bookmarks, Calendar, and Settings privately across devices.',
  settingsEnableBtn: 'Sign In / Enable Cloud Backup',
  settingsPendingPrefix: 'Email verification pending:',
  settingsCompleteVerify: 'Complete Verification',
  settingsManageAccount: 'Manage Account',
  settingsBackedUp: 'Backed up to cloud!',
  settingsRestored: 'Restored from cloud!',
  settingsNoBackup: 'No cloud backup found yet.',
  aboutCloudTitle: 'Optional Sign-In & Private Cloud Backup',
  aboutCloudIntro:
    'You can use GeekTabs immediately without creating an account—all data stays locally in your browser. If you want extra protection against clearing browser history or switching devices, you can optionally sign in to enable private automatic cloud backup.',
  aboutCloudMethodsTitle: 'Two Easy Ways to Sign In',
  aboutCloudMethods: [
    'Google One-Click Sign-In: New and returning users can click "Continue with Google" directly—no separate registration step needed.',
    'Email & Password: First-time users create an account via "Create Account" and confirm the verification email; afterwards, sign in anytime from any browser or phone.',
  ],
  aboutCloudBenefitsTitle: 'Key Benefits',
  aboutCloudBenefits: [
    'Never Lose Your Work: Automatically backs up To-Do lists, Notes, Bookmarks, Calendar events, and Settings even if browser cookies or site data are cleared.',
    'Seamless Cross-Device Sync: Log in on your desktop, laptop, or phone to restore your exact workspace in seconds.',
    'Strict Personal Privacy: Your cloud backup is isolated under your own verified account and can only be read or modified by you.',
  ],
  aboutCloudCta: 'Sign In / Enable Cloud Backup',
  aboutCloudManageCta: 'Manage Cloud Account',
};

export const AUTH_TRANSLATIONS: Record<string, AuthStrings> = {
  English: EN,
  Chinese: {
    navSignIn: '登录备份',
    navSignInTitle: '登录 / 云端自动备份',
    navAccountTitle: '云端账号',
    titleSignedOut: '云端账号与自动备份',
    subtitleSignedOut:
      '登录后即可自动云端备份并跨设备同步您的待办、笔记、书签、日历和偏好设置，清理浏览器历史也不会丢失。',
    continueGoogle: '使用 Google 一键登录',
    orEmail: '或使用邮箱和密码',
    tabSignIn: '登录',
    tabRegister: '注册新账号',
    namePlaceholder: '显示名称（可选）',
    emailPlaceholder: '邮箱地址',
    passwordPlaceholder: '密码（至少 6 位）',
    forgotPassword: '忘记密码？',
    resetTitle: '重置密码',
    resetDesc: '输入您的注册邮箱，我们将向您发送密码重置链接。',
    sendResetBtn: '发送重置邮件',
    backToSignIn: '返回登录',
    signInBtn: '登录',
    registerBtn: '创建账号',
    verifyTitle: '请先验证您的邮箱',
    verifyDesc:
      '为确保您的云端数据安全与隐私，请点击已发送到您邮箱中的验证链接，验证完成后即可开启自动云同步。',
    verifiedRefreshBtn: '我已验证，立即刷新',
    resendVerifyBtn: '重新发送验证邮件',
    verifySentNotice: '验证邮件已发送，请检查收件箱（及垃圾邮件箱）。',
    notVerifiedYet: '检测到邮箱尚未验证，请先点击邮件中的验证链接。',
    resetSentNotice: '密码重置邮件已发送，请查收邮箱。',
    titleSignedIn: '私人云端自动备份',
    privacyNote: '您的所有个人数据仅保存在您自己的私有账号空间中，完全保护个人隐私。',
    syncedDomains: '自动同步范围：待办 • 笔记 • 书签 • 日历 • 设置',
    statusSynced: '云端备份已开启',
    statusSyncing: '正在同步...',
    statusError: '同步遇到问题',
    lastSyncedLabel: '上次同步',
    neverSynced: '刚刚',
    backupNowBtn: '立即同步上传',
    restoreCloudBtn: '从云端恢复数据',
    signOutBtn: '退出登录',
    backupNowSuccess: '已将最新数据完整备份至云端！',
    restoreSuccess: '已从云端恢复您的数据！',
    noCloudBackupFound: '该账号下暂无云端备份记录。',
    closeLabel: '关闭',
    errPopupClosed: '已取消登录弹窗。',
    errPopupBlocked: '浏览器拦截了登录弹窗，请允许弹窗后重试。',
    errInvalidCred: '邮箱或密码不正确。',
    errEmailInUse: '该邮箱已注册，请直接登录。',
    errWeakPassword: '密码强度不足，请至少输入 6 位字符。',
    errInvalidEmail: '邮箱格式不正确。',
    errTooMany: '操作过于频繁，请稍后再试。',
    errNotAllowed: '该登录方式尚未在 Firebase 控制台启用，请先开启邮箱/密码登录。',
    settingsCloudTitle: '私人云端账号与自动备份',
    settingsCloudDesc:
      '使用 Google 一键登录或邮箱登录，自动将您的待办、笔记、书签、日历和设置同步到您自己的私人云端空间，防止清理浏览器数据或换设备时丢失。',
    settingsEnableBtn: '登录 / 开启云端自动备份',
    settingsPendingPrefix: '等待邮箱验证后开启同步：',
    settingsCompleteVerify: '完成邮箱验证',
    settingsManageAccount: '管理账号',
    settingsBackedUp: '已同步至云端！',
    settingsRestored: '已从云端恢复数据！',
    settingsNoBackup: '云端暂无备份记录。',
    aboutCloudTitle: '可选账号登录与私人云端自动备份',
    aboutCloudIntro:
      'GeekTabs 无需注册即可直接使用，所有内容默认保存在本地浏览器中。如果您希望在清理浏览器缓存、Cookie 或更换设备后依然完整保留个人工作区，可以按需登录开启私人云端自动备份。',
    aboutCloudMethodsTitle: '两种便捷登录方式',
    aboutCloudMethods: [
      'Google 一键登录：新老用户均无需单独注册，点击“使用 Google 一键登录”即可直接登录并自动建立个人备份空间。',
      '邮箱 + 密码登录：首次使用点击“注册新账号”并完成邮箱验证，之后在电脑或手机浏览器中随时使用邮箱和密码登录即可。',
    ],
    aboutCloudBenefitsTitle: '登录云同步的优势',
    aboutCloudBenefits: [
      '防误清丢失：待办事项、笔记、书签、日历日程和页面设置实时自动云端备份，清理浏览器历史记录也不会丢失。',
      '跨设备无缝同步：无论更换电脑、平板还是手机，登录后即可秒级恢复您的完整个人配置。',
      '严格保护个人隐私：每份云端备份仅绑定并隔离在您本人已验证的账号下，仅您本人可读取与管理，他人（包括管理员）均无法查看您的私人数据。',
    ],
    aboutCloudCta: '登录 / 开启云端备份',
    aboutCloudManageCta: '管理云端账号',
  },
  'Chinese Traditional': {
    navSignIn: '登入備份',
    navSignInTitle: '登入 / 雲端自動備份',
    navAccountTitle: '雲端帳號',
    titleSignedOut: '雲端帳號與自動備份',
    subtitleSignedOut:
      '登入後即可自動雲端備份並跨裝置同步您的待辦、筆記、書籤、行事曆與設定，清除瀏覽器紀錄也不會遺失。',
    continueGoogle: '使用 Google 一鍵登入',
    orEmail: '或使用電子郵件與密碼',
    tabSignIn: '登入',
    tabRegister: '建立帳號',
    namePlaceholder: '顯示名稱（選填）',
    emailPlaceholder: '電子郵件地址',
    passwordPlaceholder: '密碼（至少 6 位字元）',
    forgotPassword: '忘記密碼？',
    resetTitle: '重設密碼',
    resetDesc: '輸入您的電子郵件地址，我們將寄送重設密碼連結給您。',
    sendResetBtn: '寄送重設連結',
    backToSignIn: '返回登入',
    signInBtn: '登入',
    registerBtn: '建立帳號',
    verifyTitle: '請先驗證您的電子郵件',
    verifyDesc:
      '為保護您的私人雲端備份，請先點擊寄送至您信箱的驗證連結，完成後即自動啟用雲端同步。',
    verifiedRefreshBtn: '我已完成驗證 — 重新整理',
    resendVerifyBtn: '重新寄送驗證信',
    verifySentNotice: '驗證信已寄出！請檢查您的收件匣與垃圾郵件匣。',
    notVerifiedYet: '電子郵件尚未驗證，請先點擊信箱中的驗證連結。',
    resetSentNotice: '密碼重設信已寄出，請檢查您的信箱。',
    titleSignedIn: '私人雲端自動備份',
    privacyNote: '您的所有資料皆儲存在專屬私人帳號空間，僅限您本人存取。',
    syncedDomains: '自動同步內容：待辦 • 筆記 • 書籤 • 行事曆 • 設定',
    statusSynced: '雲端備份運作中',
    statusSyncing: '同步中...',
    statusError: '同步需要檢查',
    lastSyncedLabel: '上次同步',
    neverSynced: '剛剛',
    backupNowBtn: '立即備份同步',
    restoreCloudBtn: '從雲端還原資料',
    signOutBtn: '登出',
    backupNowSuccess: '已成功將最新資料備份至雲端！',
    restoreSuccess: '已從雲端還原您的資料！',
    noCloudBackupFound: '此帳號目前尚無雲端備份資料。',
    closeLabel: '關閉',
    errPopupClosed: '已關閉登入視窗。',
    errPopupBlocked: '瀏覽器封鎖了登入彈窗，請允許彈窗後再試。',
    errInvalidCred: '電子郵件或密碼不正確。',
    errEmailInUse: '此電子郵件已註冊，請直接登入。',
    errWeakPassword: '密碼長度需至少 6 個字元。',
    errInvalidEmail: '請輸入有效的電子郵件地址。',
    errTooMany: '嘗試次數過多，請稍後再試。',
    errNotAllowed: '尚未在 Firebase 控制台啟用電子郵件/密碼登入。',
    settingsCloudTitle: '私人雲端帳號與自動備份',
    settingsCloudDesc:
      '使用 Google 一鍵登入或電子郵件登入，自動將您的待辦、筆記、書籤、行事曆與設定同步到專屬私人雲端空間，防止清除瀏覽器紀錄或換裝置時遺失。',
    settingsEnableBtn: '登入 / 開啟雲端自動備份',
    settingsPendingPrefix: '等待信箱驗證後啟用同步：',
    settingsCompleteVerify: '完成信箱驗證',
    settingsManageAccount: '管理帳號',
    settingsBackedUp: '已同步至雲端！',
    settingsRestored: '已從雲端還原資料！',
    settingsNoBackup: '雲端尚無備份紀錄。',
    aboutCloudTitle: '選用帳號登入與私人雲端自動備份',
    aboutCloudIntro:
      '無須建立帳號即可直接使用 GeekTabs，所有資料預設保留在本機瀏覽器中。若希望在清除瀏覽器紀錄、Cookie 或更換裝置時依然安全保留資料，可自由選擇登入開啟私人雲端自動備份。',
    aboutCloudMethodsTitle: '兩種簡便登入方式',
    aboutCloudMethods: [
      'Google 一鍵登入：新舊用戶皆無需另外註冊，點擊「使用 Google 一鍵登入」即可立即登入並建立個人雲端空間。',
      '電子郵件 + 密碼登入：首次使用請透過「建立帳號」完成信箱驗證，日後在任何電腦或手機瀏覽器皆可直接登入。',
    ],
    aboutCloudBenefitsTitle: '主要好處',
    aboutCloudBenefits: [
      '不怕資料被清除：待辦事項、筆記、書籤、行事曆與偏好設定自動雲端備份，清理瀏覽器資料後仍可完整找回。',
      '跨裝置即時同步：在公司電腦、筆電或手機登入同一帳號，即可立即還原完整工作空間。',
      '嚴格守護個人隱私：雲端備份僅限本人已完成驗證的帳號存取，其他人無法檢視您的私人內容。',
    ],
    aboutCloudCta: '登入 / 開啟雲端備份',
    aboutCloudManageCta: '管理雲端帳號',
  },
  Spanish: {
    ...EN,
    navSignIn: 'Iniciar sesión',
    navSignInTitle: 'Iniciar sesión / Copia en la nube',
    navAccountTitle: 'Cuenta',
    titleSignedOut: 'Cuenta y copia en la nube',
    subtitleSignedOut: 'Inicia sesión para respaldar y sincronizar automáticamente Tareas, Notas, Marcadores, Calendario y Ajustes entre dispositivos.',
    continueGoogle: 'Continuar con Google',
    orEmail: 'o usa correo y contraseña',
    tabSignIn: 'Iniciar sesión',
    tabRegister: 'Crear cuenta',
    namePlaceholder: 'Nombre visible (opcional)',
    emailPlaceholder: 'Correo electrónico',
    passwordPlaceholder: 'Contraseña (mín. 6 caracteres)',
    forgotPassword: '¿Olvidaste tu contraseña?',
    resetTitle: 'Restablecer contraseña',
    resetDesc: 'Ingresa tu correo electrónico y te enviaremos un enlace de restablecimiento.',
    sendResetBtn: 'Enviar enlace',
    backToSignIn: 'Volver a iniciar sesión',
    signInBtn: 'Iniciar sesión',
    registerBtn: 'Crear cuenta',
    verifyTitle: 'Verifica tu correo',
    verifyDesc: 'Para proteger tu respaldo privado, haz clic en el enlace de verificación enviado a tu correo antes de activar la sincronización.',
    verifiedRefreshBtn: 'Ya verifiqué — Actualizar',
    resendVerifyBtn: 'Reenviar correo',
    verifySentNotice: '¡Correo de verificación enviado! Revisa tu bandeja de entrada.',
    notVerifiedYet: 'El correo aún no está verificado. Haz clic primero en el enlace enviado.',
    resetSentNotice: '¡Correo de restablecimiento enviado!',
    titleSignedIn: 'Copia privada en la nube',
    privacyNote: 'Tus datos se guardan de forma privada bajo tu propia cuenta y solo tú puedes leerlos.',
    syncedDomains: 'Sincronización automática: Tareas • Notas • Marcadores • Calendario • Ajustes',
    statusSynced: 'Copia en la nube activa',
    statusSyncing: 'Sincronizando...',
    statusError: 'Error de sincronización',
    lastSyncedLabel: 'Última sincronización',
    neverSynced: 'Ahora mismo',
    backupNowBtn: 'Sincronizar ahora',
    restoreCloudBtn: 'Restaurar desde la nube',
    signOutBtn: 'Cerrar sesión',
    backupNowSuccess: '¡Datos respaldados en la nube!',
    restoreSuccess: '¡Copia restaurada desde la nube!',
    noCloudBackupFound: 'Aún no hay copia en la nube para esta cuenta.',
    closeLabel: 'Cerrar',
    errPopupClosed: 'Se cerró la ventana de inicio de sesión.',
    errPopupBlocked: 'El navegador bloqueó la ventana emergente.',
    errInvalidCred: 'Correo o contraseña incorrectos.',
    errEmailInUse: 'Este correo ya está registrado. Inicia sesión.',
    errWeakPassword: 'La contraseña debe tener al menos 6 caracteres.',
    errInvalidEmail: 'Ingresa un correo válido.',
    errTooMany: 'Demasiados intentos. Intenta más tarde.',
    settingsCloudTitle: 'Cuenta en la nube y respaldo automático',
    settingsCloudDesc: 'Inicia sesión con Google o correo para respaldar y sincronizar automáticamente Tareas, Notas, Marcadores, Calendario y Ajustes entre dispositivos.',
    settingsEnableBtn: 'Iniciar sesión / Activar respaldo',
    settingsPendingPrefix: 'Verificación pendiente:',
    settingsCompleteVerify: 'Completar verificación',
    settingsManageAccount: 'Gestionar cuenta',
    settingsBackedUp: '¡Respaldado en la nube!',
    settingsRestored: '¡Restaurado desde la nube!',
    settingsNoBackup: 'No se encontró copia en la nube.',
    aboutCloudTitle: 'Inicio de sesión opcional y copia privada en la nube',
    aboutCloudIntro: 'Puedes usar GeekTabs sin registrarte con almacenamiento local. Si deseas proteger tus datos frente a limpiezas del navegador o cambios de dispositivo, inicia sesión opcionalmente para activar la copia automática privada.',
    aboutCloudMethodsTitle: 'Dos formas fáciles de acceder',
    aboutCloudMethods: [
      'Acceso con Google en un clic: haz clic en "Continuar con Google" sin registro previo.',
      'Correo y contraseña: crea tu cuenta una sola vez, verifica tu correo y accede desde cualquier navegador o móvil.',
    ],
    aboutCloudBenefitsTitle: 'Beneficios clave',
    aboutCloudBenefits: [
      'Protección ante borrado de historial: Tareas, Notas, Marcadores, Calendario y Ajustes permanecen seguros en la nube.',
      'Sincronización entre dispositivos: recupera todo tu espacio de trabajo en segundos.',
      'Privacidad estricta: tus datos pertenecen únicamente a tu cuenta verificada.',
    ],
    aboutCloudCta: 'Iniciar sesión / Activar respaldo',
    aboutCloudManageCta: 'Gestionar cuenta en la nube',
  },
  French: {
    ...EN,
    navSignIn: 'Connexion',
    navSignInTitle: 'Connexion / Sauvegarde cloud',
    navAccountTitle: 'Compte',
    titleSignedOut: 'Compte cloud & sauvegarde',
    subtitleSignedOut: 'Connectez-vous pour sauvegarder et synchroniser automatiquement Tâches, Notes, Signets, Calendrier et Paramètres sur tous vos appareils.',
    continueGoogle: 'Continuer avec Google',
    orEmail: 'ou par e-mail et mot de passe',
    tabSignIn: 'Connexion',
    tabRegister: 'Créer un compte',
    namePlaceholder: 'Nom affiché (facultatif)',
    emailPlaceholder: 'Adresse e-mail',
    passwordPlaceholder: 'Mot de passe (6 caractères min.)',
    forgotPassword: 'Mot de passe oublié ?',
    resetTitle: 'Réinitialiser le mot de passe',
    resetDesc: 'Saisissez votre e-mail pour recevoir un lien de réinitialisation.',
    sendResetBtn: 'Envoyer le lien',
    backToSignIn: 'Retour à la connexion',
    signInBtn: 'Se connecter',
    registerBtn: 'Créer un compte',
    verifyTitle: 'Vérifiez votre e-mail',
    verifyDesc: 'Pour protéger votre sauvegarde privée, cliquez sur le lien de vérification envoyé à votre adresse e-mail.',
    verifiedRefreshBtn: "J'ai vérifié — Actualiser",
    resendVerifyBtn: "Renvoyer l'e-mail",
    verifySentNotice: 'E-mail de vérification envoyé ! Vérifiez votre boîte de réception.',
    notVerifiedYet: "L'e-mail n'est pas encore vérifié.",
    resetSentNotice: 'E-mail de réinitialisation envoyé !',
    titleSignedIn: 'Sauvegarde cloud privée',
    privacyNote: 'Vos données sont stockées de manière privée sur votre propre compte et lisibles uniquement par vous.',
    syncedDomains: 'Synchronisation auto : Tâches • Notes • Signets • Calendrier • Paramètres',
    statusSynced: 'Sauvegarde cloud active',
    statusSyncing: 'Synchronisation...',
    statusError: 'Erreur de synchronisation',
    lastSyncedLabel: 'Dernière synchro',
    neverSynced: "À l'instant",
    backupNowBtn: 'Synchroniser',
    restoreCloudBtn: 'Restaurer du cloud',
    signOutBtn: 'Se déconnecter',
    backupNowSuccess: 'Données sauvegardées dans le cloud !',
    restoreSuccess: 'Sauvegarde restaurée !',
    noCloudBackupFound: 'Aucune sauvegarde cloud trouvée pour ce compte.',
    closeLabel: 'Fermer',
    errPopupClosed: 'Fenêtre de connexion fermée.',
    errPopupBlocked: 'Fenêtre bloquée par le navigateur.',
    errInvalidCred: 'E-mail ou mot de passe incorrect.',
    errEmailInUse: 'Cet e-mail est déjà utilisé. Connectez-vous.',
    errWeakPassword: 'Le mot de passe doit contenir au moins 6 caractères.',
    errInvalidEmail: 'Adresse e-mail invalide.',
    errTooMany: 'Trop de tentatives. Réessayez plus tard.',
    settingsCloudTitle: 'Compte cloud et sauvegarde auto',
    settingsCloudDesc: 'Connectez-vous avec Google ou par e-mail pour sauvegarder et synchroniser automatiquement Tâches, Notes, Signets, Calendrier et Paramètres.',
    settingsEnableBtn: 'Se connecter / Activer le cloud',
    settingsPendingPrefix: 'Vérification en attente :',
    settingsCompleteVerify: 'Terminer la vérification',
    settingsManageAccount: 'Gérer le compte',
    settingsBackedUp: 'Sauvegardé dans le cloud !',
    settingsRestored: 'Restauré depuis le cloud !',
    settingsNoBackup: 'Aucune sauvegarde trouvée.',
    aboutCloudTitle: 'Connexion facultative et sauvegarde cloud privée',
    aboutCloudIntro: "GeekTabs fonctionne sans compte en local. Connectez-vous si vous souhaitez protéger vos données contre l'effacement du navigateur ou changer d'appareil facilement.",
    aboutCloudMethodsTitle: 'Deux méthodes simples',
    aboutCloudMethods: [
      'Connexion Google en un clic : cliquez directement sur « Continuer avec Google » sans inscription préalable.',
      'E-mail et mot de passe : créez un compte, validez votre adresse e-mail puis connectez-vous sur n’importe quel appareil.',
    ],
    aboutCloudBenefitsTitle: 'Avantages principaux',
    aboutCloudBenefits: [
      "Protection anti-perte : vos Tâches, Notes, Signets, Calendrier et Paramètres survivent au nettoyage des cookies.",
      'Synchronisation multi-appareils : retrouvez votre espace complet sur ordinateur comme sur mobile.',
      'Confidentialité stricte : vos données privées ne sont accessibles que par votre compte vérifié.',
    ],
    aboutCloudCta: 'Se connecter / Sauvegarde cloud',
    aboutCloudManageCta: 'Gérer le compte cloud',
  },
  German: {
    ...EN,
    navSignIn: 'Anmelden',
    navSignInTitle: 'Anmelden / Cloud-Backup',
    navAccountTitle: 'Konto',
    titleSignedOut: 'Cloud-Konto & Backup',
    subtitleSignedOut: 'Melde dich an, um Aufgaben, Notizen, Lesezeichen, Kalender und Einstellungen privat geräteübergreifend zu sichern.',
    continueGoogle: 'Mit Google fortfahren',
    orEmail: 'oder per E-Mail & Passwort',
    tabSignIn: 'Anmelden',
    tabRegister: 'Konto erstellen',
    namePlaceholder: 'Anzeigename (optional)',
    emailPlaceholder: 'E-Mail-Adresse',
    passwordPlaceholder: 'Passwort (mind. 6 Zeichen)',
    forgotPassword: 'Passwort vergessen?',
    resetTitle: 'Passwort zurücksetzen',
    resetDesc: 'Gib deine E-Mail-Adresse ein, um einen Link zum Zurücksetzen zu erhalten.',
    sendResetBtn: 'Link senden',
    backToSignIn: 'Zurück zur Anmeldung',
    signInBtn: 'Anmelden',
    registerBtn: 'Konto erstellen',
    verifyTitle: 'E-Mail bestätigen',
    verifyDesc: 'Klicke auf den Bestätigungslink in deinem Postfach, bevor die Cloud-Synchronisierung aktiviert wird.',
    verifiedRefreshBtn: 'Bestätigt — Aktualisieren',
    resendVerifyBtn: 'E-Mail erneut senden',
    verifySentNotice: 'Bestätigungs-E-Mail gesendet!',
    notVerifiedYet: 'E-Mail ist noch nicht bestätigt.',
    resetSentNotice: 'E-Mail zum Zurücksetzen gesendet!',
    titleSignedIn: 'Privates Cloud-Backup',
    privacyNote: 'Deine Daten werden privat unter deinem eigenen Konto gespeichert und sind nur für dich lesbar.',
    syncedDomains: 'Auto-Sync: Aufgaben • Notizen • Lesezeichen • Kalender • Einstellungen',
    statusSynced: 'Cloud-Backup aktiv',
    statusSyncing: 'Synchronisiere...',
    statusError: 'Sync-Fehler',
    lastSyncedLabel: 'Zuletzt gesichert',
    neverSynced: 'Gerade eben',
    backupNowBtn: 'Jetzt sichern',
    restoreCloudBtn: 'Aus Cloud laden',
    signOutBtn: 'Abmelden',
    backupNowSuccess: 'In der Cloud gesichert!',
    restoreSuccess: 'Aus der Cloud wiederhergestellt!',
    noCloudBackupFound: 'Noch kein Cloud-Backup vorhanden.',
    closeLabel: 'Schließen',
    errPopupClosed: 'Anmeldefenster geschlossen.',
    errPopupBlocked: 'Popup wurde vom Browser blockiert.',
    errInvalidCred: 'Falsche E-Mail oder falsches Passwort.',
    errEmailInUse: 'Diese E-Mail ist bereits registriert.',
    errWeakPassword: 'Passwort muss mindestens 6 Zeichen lang sein.',
    errInvalidEmail: 'Ungültige E-Mail-Adresse.',
    errTooMany: 'Zu viele Versuche. Bitte später erneut versuchen.',
    settingsCloudTitle: 'Cloud-Konto & Auto-Backup',
    settingsCloudDesc: 'Mit Google oder E-Mail anmelden, um Aufgaben, Notizen, Lesezeichen, Kalender und Einstellungen automatisch privat zu sichern.',
    settingsEnableBtn: 'Anmelden / Cloud-Backup aktivieren',
    settingsPendingPrefix: 'E-Mail-Bestätigung ausstehend:',
    settingsCompleteVerify: 'Bestätigung abschließen',
    settingsManageAccount: 'Konto verwalten',
    settingsBackedUp: 'In Cloud gesichert!',
    settingsRestored: 'Aus Cloud wiederhergestellt!',
    settingsNoBackup: 'Noch kein Backup vorhanden.',
    aboutCloudTitle: 'Optionale Anmeldung & Privates Cloud-Backup',
    aboutCloudIntro: 'GeekTabs funktioniert komplett ohne Konto lokal im Browser. Wer seine Daten vor Browser-Bereinigung oder beim Gerätewechsel schützen möchte, kann optional das private Cloud-Backup aktivieren.',
    aboutCloudMethodsTitle: 'Zwei einfache Anmeldewege',
    aboutCloudMethods: [
      'Google 1-Klick-Anmeldung: Direkt auf „Mit Google fortfahren“ klicken – ohne separate Registrierung.',
      'E-Mail & Passwort: Einmalig Konto erstellen, E-Mail bestätigen und jederzeit auf jedem Gerät anmelden.',
    ],
    aboutCloudBenefitsTitle: 'Deine Vorteile',
    aboutCloudBenefits: [
      'Schutz vor Datenverlust: Aufgaben, Notizen, Lesezeichen, Kalender und Einstellungen bleiben beim Löschen von Cookies erhalten.',
      'Geräteübergreifend synchron: Auf PC und Smartphone sofort derselbe Arbeitsbereich.',
      'Strikte Privatsphäre: Ausschließlich du kannst auf dein verifiziertes Konto zugreifen.',
    ],
    aboutCloudCta: 'Anmelden / Cloud-Backup',
    aboutCloudManageCta: 'Cloud-Konto verwalten',
  },
  Japanese: {
    ...EN,
    navSignIn: 'ログイン',
    navSignInTitle: 'ログイン / クラウドバックアップ',
    navAccountTitle: 'アカウント',
    titleSignedOut: 'クラウドアカウントと自動バックアップ',
    subtitleSignedOut: 'ログインすると、To-Do、メモ、ブックマーク、カレンダー、設定をデバイス間で安全に自動同期・バックアップします。',
    continueGoogle: 'Google で続行',
    orEmail: 'またはメールとパスワードでログイン',
    tabSignIn: 'ログイン',
    tabRegister: '新規登録',
    namePlaceholder: '表示名（任意）',
    emailPlaceholder: 'メールアドレス',
    passwordPlaceholder: 'パスワード（6文字以上）',
    forgotPassword: 'パスワードをお忘れですか？',
    resetTitle: 'パスワードをリセット',
    resetDesc: '登録メールアドレスを入力すると、再設定用リンクを送信します。',
    sendResetBtn: '再設定メールを送信',
    backToSignIn: 'ログインに戻る',
    signInBtn: 'ログイン',
    registerBtn: 'アカウント作成',
    verifyTitle: 'メール認証が必要です',
    verifyDesc: 'バックアップを保護するため、メール内の認証リンクをクリックしてから同期を開始してください。',
    verifiedRefreshBtn: '認証済み — 更新する',
    resendVerifyBtn: '認証メールを再送',
    verifySentNotice: '認証メールを送信しました。受信トレイをご確認ください。',
    notVerifiedYet: 'まだメール認証が完了していません。',
    resetSentNotice: 'パスワード再設定メールを送信しました。',
    titleSignedIn: 'プライベートクラウドバックアップ',
    privacyNote: 'データはあなた専用のアカウント空間に保存され、本人以外からは閲覧できません。',
    syncedDomains: '自動同期対象：To-Do • メモ • ブックマーク • カレンダー • 設定',
    statusSynced: 'クラウド同期中',
    statusSyncing: '同期しています...',
    statusError: '同期エラー',
    lastSyncedLabel: '最終同期',
    neverSynced: 'たった今',
    backupNowBtn: '今すぐ同期',
    restoreCloudBtn: 'クラウドから復元',
    signOutBtn: 'ログアウト',
    backupNowSuccess: 'クラウドにバックアップしました！',
    restoreSuccess: 'クラウドから復元しました！',
    noCloudBackupFound: 'クラウドバックアップがまだありません。',
    closeLabel: '閉じる',
    errPopupClosed: 'ログインウィンドウが閉じられました。',
    errPopupBlocked: 'ポップアップがブロックされました。許可して再試行してください。',
    errInvalidCred: 'メールアドレスまたはパスワードが正しくありません。',
    errEmailInUse: 'このメールアドレスは既に登録されています。',
    errWeakPassword: 'パスワードは6文字以上にしてください。',
    errInvalidEmail: '有効なメールアドレスを入力してください。',
    errTooMany: '試行回数が多すぎます。しばらくしてからお試しください。',
    settingsCloudTitle: 'クラウドアカウントと自動バックアップ',
    settingsCloudDesc: 'Google またはメールでログインすると、To-Do、メモ、ブックマーク、カレンダー、設定が自動的にプライベートクラウドへ保存されます。',
    settingsEnableBtn: 'ログイン / 自動バックアップを有効化',
    settingsPendingPrefix: 'メール認証待ち：',
    settingsCompleteVerify: '認証を完了する',
    settingsManageAccount: 'アカウント管理',
    settingsBackedUp: 'クラウドに保存しました！',
    settingsRestored: 'クラウドから復元しました！',
    settingsNoBackup: 'クラウドバックアップが見つかりません。',
    aboutCloudTitle: '任意ログインとプライベートクラウド自動バックアップ',
    aboutCloudIntro: 'GeekTabs は登録なしでもローカルブラウザでそのまま使えます。履歴削除や端末変更でのデータ消失を防ぎたい場合は、任意でログインして自動クラウドバックアップを有効にできます。',
    aboutCloudMethodsTitle: '2つの簡単なログイン方法',
    aboutCloudMethods: [
      'Google ワンクリックログイン：事前の登録不要で「Google で続行」をクリックするだけで始められます。',
      'メール＆パスワード：初回に「新規登録」とメール認証を行うと、PC・スマホのどのブラウザからでもログインできます。',
    ],
    aboutCloudBenefitsTitle: '主なメリット',
    aboutCloudBenefits: [
      'データ消失を防止：Cookie や履歴を削除しても To-Do・メモ・ブックマーク・カレンダー・設定を自動保護。',
      'デバイス間でシームレスに復元：新しい端末でもログインするだけで作業環境をすぐ復元できます。',
      '徹底したプライバシー保護：本人確認済みアカウントにのみ分離保存され、他の人は閲覧できません。',
    ],
    aboutCloudCta: 'ログイン / バックアップ有効化',
    aboutCloudManageCta: 'クラウドアカウント管理',
  },
  Korean: {
    ...EN,
    navSignIn: '로그인',
    navSignInTitle: '로그인 / 클라우드 백업',
    navAccountTitle: '계정',
    titleSignedOut: '클라우드 계정 및 자동 백업',
    subtitleSignedOut: '로그인하면 할 일, 메모, 북마크, 캘린더, 설정을 기기 간 안전하게 자동 백업 및 동기화할 수 있습니다.',
    continueGoogle: 'Google로 계속하기',
    orEmail: '또는 이메일과 비밀번호 사용',
    tabSignIn: '로그인',
    tabRegister: '계정 만들기',
    namePlaceholder: '표시 이름 (선택)',
    emailPlaceholder: '이메일 주소',
    passwordPlaceholder: '비밀번호 (6자 이상)',
    forgotPassword: '비밀번호를 잊으셨나요?',
    resetTitle: '비밀번호 재설정',
    resetDesc: '이메일 주소를 입력하시면 비밀번호 재설정 링크를 보내드립니다.',
    sendResetBtn: '재설정 링크 보내기',
    backToSignIn: '로그인으로 돌아가기',
    signInBtn: '로그인',
    registerBtn: '계정 만들기',
    verifyTitle: '이메일 인증 필요',
    verifyDesc: '개인 백업을 보호하기 위해 이메일로 전송된 인증 링크를 먼저 클릭해주세요.',
    verifiedRefreshBtn: '인증 완료 — 새로고침',
    resendVerifyBtn: '인증 메일 재전송',
    verifySentNotice: '인증 이메일을 보냈습니다. 받은편지함을 확인하세요.',
    notVerifiedYet: '아직 이메일 인증이 완료되지 않았습니다.',
    resetSentNotice: '비밀번호 재설정 이메일을 보냈습니다.',
    titleSignedIn: '개인 클라우드 백업',
    privacyNote: '모든 데이터는 본인 계정에만 비공개 저장되며 본인만 열람할 수 있습니다.',
    syncedDomains: '자동 동기화: 할 일 • 메모 • 북마크 • 캘린더 • 설정',
    statusSynced: '클라우드 백업 활성',
    statusSyncing: '동기화 중...',
    statusError: '동기화 오류',
    lastSyncedLabel: '최근 동기화',
    neverSynced: '방금',
    backupNowBtn: '지금 동기화',
    restoreCloudBtn: '클라우드에서 복원',
    signOutBtn: '로그아웃',
    backupNowSuccess: '클라우드에 백업되었습니다!',
    restoreSuccess: '클라우드에서 복원되었습니다!',
    noCloudBackupFound: '이 계정에 저장된 백업이 없습니다.',
    closeLabel: '닫기',
    errPopupClosed: '로그인 창이 닫혔습니다.',
    errPopupBlocked: '브라우저에서 팝업이 차단되었습니다.',
    errInvalidCred: '이메일 또는 비밀번호가 올바르지 않습니다.',
    errEmailInUse: '이미 가입된 이메일입니다.',
    errWeakPassword: '비밀번호는 최소 6자 이상이어야 합니다.',
    errInvalidEmail: '유효한 이메일 주소를 입력하세요.',
    errTooMany: '요청이 너무 많습니다. 잠시 후 다시 시도하세요.',
    settingsCloudTitle: '클라우드 계정 및 자동 백업',
    settingsCloudDesc: 'Google 또는 이메일로 로그인하여 할 일, 메모, 북마크, 캘린더 및 설정을 개인 클라우드에 자동 동기화하세요.',
    settingsEnableBtn: '로그인 / 클라우드 백업 켜기',
    settingsPendingPrefix: '이메일 인증 대기 중:',
    settingsCompleteVerify: '인증 완료하기',
    settingsManageAccount: '계정 관리',
    settingsBackedUp: '클라우드에 백업됨!',
    settingsRestored: '클라우드에서 복원됨!',
    settingsNoBackup: '백업을 찾을 수 없습니다.',
    aboutCloudTitle: '선택적 로그인 및 개인 클라우드 백업',
    aboutCloudIntro: '계정 없이도 브라우저 로컬 저장소로 바로 사용할 수 있습니다. 브라우저 기록 삭제나 기기 변경 시 데이터를 안전하게 지키고 싶다면 로그인해 자동 백업을 켜세요.',
    aboutCloudMethodsTitle: '두 가지 간편한 로그인 방법',
    aboutCloudMethods: [
      'Google 원클릭 로그인: 별도 회원가입 없이 "Google로 계속하기"를 누르면 바로 시작됩니다.',
      '이메일 및 비밀번호: 처음 이용 시 계정 생성과 이메일 인증을 거친 뒤 어떤 기기에서도 로그인할 수 있습니다.',
    ],
    aboutCloudBenefitsTitle: '주요 장점',
    aboutCloudBenefits: [
      '데이터 손실 방지: 쿠키나 방문 기록을 지워도 할 일, 메모, 북마크, 캘린더, 설정이 안전하게 유지됩니다.',
      '기기 간 즉시 동기화: PC, 노트북, 모바일 어디서나 동일한 작업 환경을 바로 복원합니다.',
      '철저한 개인정보 보호: 검증된 본인 계정 공간에만 격리 저장되어 타인이 볼 수 없습니다.',
    ],
    aboutCloudCta: '로그인 / 클라우드 백업',
    aboutCloudManageCta: '클라우드 계정 관리',
  },
  Italian: {
    ...EN,
    navSignIn: 'Accedi',
    navSignInTitle: 'Accedi / Backup cloud',
    navAccountTitle: 'Account',
    titleSignedOut: 'Account e backup cloud',
    continueGoogle: 'Continua con Google',
    orEmail: 'oppure usa email e password',
    tabSignIn: 'Accedi',
    tabRegister: 'Crea account',
    signInBtn: 'Accedi',
    registerBtn: 'Crea account',
    signOutBtn: 'Esci',
    backupNowBtn: 'Sincronizza ora',
    restoreCloudBtn: 'Ripristina dal cloud',
    settingsCloudTitle: 'Account cloud e backup automatico',
    settingsEnableBtn: 'Accedi / Attiva backup cloud',
    aboutCloudTitle: 'Accesso facoltativo e backup cloud privato',
    aboutCloudIntro: 'Puoi usare GeekTabs subito senza account. Accedendo proteggi Attività, Note, Segnalibri, Calendario e Impostazioni dalla pulizia del browser e sincronizzi tra dispositivi.',
    aboutCloudMethodsTitle: 'Due modi semplici per accedere',
    aboutCloudMethods: [
      'Accesso rapido con Google: nessuna registrazione separata richiesta.',
      'Email e password: crea un account una volta sola, verifica l’email e accedi ovunque.',
    ],
    aboutCloudBenefitsTitle: 'Vantaggi principali',
    aboutCloudBenefits: [
      'Nessuna perdita di dati dopo la pulizia di cookie o cronologia.',
      'Sincronizzazione immediata su desktop e mobile.',
      'Massima privacy: i dati restano leggibili solo dal tuo account verificato.',
    ],
    aboutCloudCta: 'Accedi / Attiva backup',
    aboutCloudManageCta: 'Gestisci account cloud',
  },
  Russian: {
    ...EN,
    navSignIn: 'Войти',
    navSignInTitle: 'Вход / Облачное резервирование',
    navAccountTitle: 'Аккаунт',
    titleSignedOut: 'Облачный аккаунт и резервная копия',
    subtitleSignedOut: 'Войдите, чтобы автоматически сохранять и синхронизировать Задачи, Заметки, Закладки, Календарь и Настройки между устройствами.',
    continueGoogle: 'Войти через Google',
    orEmail: 'или по эл. почте и паролю',
    tabSignIn: 'Войти',
    tabRegister: 'Регистрация',
    emailPlaceholder: 'Эл. почта',
    passwordPlaceholder: 'Пароль (минимум 6 символов)',
    signInBtn: 'Войти',
    registerBtn: 'Создать аккаунт',
    signOutBtn: 'Выйти',
    backupNowBtn: 'Синхронизировать',
    restoreCloudBtn: 'Восстановить',
    settingsCloudTitle: 'Облачный аккаунт и автокопия',
    settingsEnableBtn: 'Войти / Включить облачную копию',
    aboutCloudTitle: 'Необязательный вход и личная облачная копия',
    aboutCloudIntro: 'Вы можете пользоваться GeekTabs без регистрации — данные хранятся локально. Вход по желанию защищает данные при очистке браузера и синхронизирует устройства.',
    aboutCloudMethodsTitle: 'Два удобных способа входа',
    aboutCloudMethods: [
      'Вход через Google в один клик: регистрация не требуется.',
      'Почта и пароль: создайте аккаунт один раз, подтвердите почту и входите с любого устройства.',
    ],
    aboutCloudBenefitsTitle: 'Преимущества',
    aboutCloudBenefits: [
      'Защита от потери данных при удалении cookie и истории браузера.',
      'Мгновенная синхронизация между ПК и телефоном.',
      'Строгая конфиденциальность: доступ есть только у вашего подтверждённого аккаунта.',
    ],
    aboutCloudCta: 'Войти / Включить копию',
    aboutCloudManageCta: 'Управление аккаунтом',
  },
  Luxembourgish: {
    ...EN,
    navSignIn: 'Umellen',
    navSignInTitle: 'Umellen / Cloud-Backup',
    navAccountTitle: 'Kont',
    continueGoogle: 'Mat Google weiderfueren',
    tabSignIn: 'Umellen',
    tabRegister: 'Kont erstellen',
    signOutBtn: 'Ofmellen',
    aboutCloudTitle: 'Optional Umeldung & Privaten Cloud-Backup',
    aboutCloudIntro: 'GeekTabs funktionéiert direkt ouni Kont lokal am Browser. Wann Dir Är Aufgaben, Notizen, Lieszeechen, Kalenner an Astellungen virum Läschen schützen wëllt, kënnt Dir Iech optional umellen.',
  },
  Dutch: {
    ...EN,
    navSignIn: 'Inloggen',
    navSignInTitle: 'Inloggen / Cloudback-up',
    navAccountTitle: 'Account',
    titleSignedOut: 'Cloudaccount & back-up',
    subtitleSignedOut: 'Log in om Taken, Notities, Bladwijzers, Kalender en Instellingen automatisch privé te back-uppen en synchroniseren.',
    continueGoogle: 'Doorgaan met Google',
    orEmail: 'of gebruik e-mail & wachtwoord',
    tabSignIn: 'Inloggen',
    tabRegister: 'Account maken',
    signInBtn: 'Inloggen',
    registerBtn: 'Account maken',
    signOutBtn: 'Uitloggen',
    backupNowBtn: 'Nu synchroniseren',
    restoreCloudBtn: 'Herstellen uit cloud',
    settingsCloudTitle: 'Cloudaccount & automatische back-up',
    settingsEnableBtn: 'Inloggen / Cloudback-up inschakelen',
    aboutCloudTitle: 'Optioneel inloggen & privé cloudback-up',
    aboutCloudIntro: 'U kunt GeekTabs direct zonder account lokaal gebruiken. Door optioneel in te loggen blijven uw Taken, Notities, Bladwijzers, Kalender en Instellingen veilig bewaard bij het wissen van browsergegevens of wisselen van apparaat.',
    aboutCloudMethodsTitle: 'Twee makkelijke manieren',
    aboutCloudMethods: [
      'Google 1-klik: klik direct op "Doorgaan met Google" zonder apart te registreren.',
      'E-mail & wachtwoord: maak eenmalig een account, bevestig uw e-mail en log overal in.',
    ],
    aboutCloudBenefitsTitle: 'Voordelen',
    aboutCloudBenefits: [
      'Geen gegevensverlies na het wissen van cookies of geschiedenis.',
      'Automatische synchronisatie tussen desktop en mobiel.',
      'Strikte privacy: alleen uw geverifieerde account heeft toegang.',
    ],
    aboutCloudCta: 'Inloggen / Back-up activeren',
    aboutCloudManageCta: 'Cloudaccount beheren',
  },
  Belgum: {
    ...EN,
    navSignIn: 'Aanmelden',
    navSignInTitle: 'Aanmelden / Cloudback-up',
    navAccountTitle: 'Account',
    titleSignedOut: 'Cloudaccount & back-up',
    subtitleSignedOut: 'Meld u aan om Taken, Notities, Bladwijzers, Kalender en Instellingen automatisch privé te bewaren en te synchroniseren.',
    continueGoogle: 'Doorgaan met Google',
    orEmail: 'of gebruik e-mail & wachtwoord',
    tabSignIn: 'Aanmelden',
    tabRegister: 'Account aanmaken',
    signInBtn: 'Aanmelden',
    registerBtn: 'Account aanmaken',
    signOutBtn: 'Afmelden',
    backupNowBtn: 'Nu synchroniseren',
    restoreCloudBtn: 'Herstellen uit cloud',
    settingsCloudTitle: 'Cloudaccount & automatische back-up',
    settingsEnableBtn: 'Aanmelden / Cloudback-up inschakelen',
    aboutCloudTitle: 'Optioneel aanmelden & privé cloudback-up',
    aboutCloudIntro: 'U gebruikt GeekTabs meteen zonder account in uw browser. Wilt u bescherming tegen het wissen van browsergeschiedenis of vlot wisselen tussen toestellen, meld u dan vrijblijvend aan voor automatische cloudback-up.',
    aboutCloudMethodsTitle: 'Twee eenvoudige manieren',
    aboutCloudMethods: [
      'Google met één klik: klik op "Doorgaan met Google" zonder aparte registratie.',
      'E-mail & wachtwoord: maak eenmaal een account aan, bevestig uw e-mail en meld u overal aan.',
    ],
    aboutCloudBenefitsTitle: 'Voordelen',
    aboutCloudBenefits: [
      'Beschermd tegen wissen van browsergegevens en cookies.',
      'Naadloze synchronisatie tussen computer en smartphone.',
      'Strikte privacy: alleen u hebt toegang tot uw eigen geverifieerde back-up.',
    ],
    aboutCloudCta: 'Aanmelden / Back-up activeren',
    aboutCloudManageCta: 'Cloudaccount beheren',
  },
  Swedish: {
    ...EN,
    navSignIn: 'Logga in',
    continueGoogle: 'Fortsätt med Google',
    tabSignIn: 'Logga in',
    tabRegister: 'Skapa konto',
    signOutBtn: 'Logga ut',
    aboutCloudTitle: 'Valfri inloggning & privat molnbackup',
    aboutCloudIntro: 'GeekTabs fungerar lokalt utan konto. Logga in om du vill skydda Uppgifter, Anteckningar, Bokmärken, Kalender och Inställningar om webbläsardata rensas eller när du byter enhet.',
  },
  Finnish: {
    ...EN,
    navSignIn: 'Kirjaudu',
    continueGoogle: 'Jatka Googlella',
    tabSignIn: 'Kirjaudu',
    tabRegister: 'Luo tili',
    signOutBtn: 'Kirjaudu ulos',
    aboutCloudTitle: 'Valinnainen kirjautuminen & yksityinen pilvivarmuuskopio',
    aboutCloudIntro: 'GeekTabs toimii ilman tiliä paikallisesti. Kirjautumalla suojaat tehtävät, muistiinpanot, kirjanmerkit, kalenterin ja asetukset selaimen tyhjennykseltä.',
  },
  Hindi: {
    ...EN,
    navSignIn: 'साइन इन',
    continueGoogle: 'Google से जारी रखें',
    tabSignIn: 'साइन इन',
    tabRegister: 'खाता बनाएं',
    signOutBtn: 'साइन आउट',
    aboutCloudTitle: 'वैकल्पिक साइन-इन और निजी क्लाउड बैकअप',
    aboutCloudIntro: 'बिना खाते के भी GeekTabs लोकल ब्राउज़र में काम करता है। यदि आप ब्राउज़र हिस्ट्री साफ होने या डिवाइस बदलने पर भी अपना डेटा सुरक्षित रखना चाहते हैं, तो वैकल्पिक रूप से साइन इन करें।',
  },
  Norwegian: {
    ...EN,
    navSignIn: 'Logg inn',
    continueGoogle: 'Fortsett med Google',
    tabSignIn: 'Logg inn',
    tabRegister: 'Opprett konto',
    signOutBtn: 'Logg ut',
    aboutCloudTitle: 'Valgfri innlogging og privat skysikkerhetskopi',
    aboutCloudIntro: 'GeekTabs fungerer lokalt uten konto. Ved å logge inn sikres oppgaver, notater, bokmerker, kalender og innstillinger automatisk i skyen.',
  },
  Thai: {
    ...EN,
    navSignIn: 'เข้าสู่ระบบ',
    continueGoogle: 'ดำเนินการต่อด้วย Google',
    tabSignIn: 'เข้าสู่ระบบ',
    tabRegister: 'สร้างบัญชี',
    signOutBtn: 'ออกจากระบบ',
    aboutCloudTitle: 'การเข้าสู่ระบบเสริมและการสำรองข้อมูลคลาวด์ส่วนตัว',
    aboutCloudIntro: 'ใช้งาน GeekTabs ได้ทันทีโดยไม่ต้องสมัครบัญชี หากต้องการสำรองข้อมูลอัตโนมัติป้องกันข้อมูลหายเมื่อล้างประวัติเบราว์เซอร์หรือเปลี่ยนอุปกรณ์ สามารถเข้าสู่ระบบได้ตามต้องการ',
  },
  Portuguese: {
    ...EN,
    navSignIn: 'Entrar',
    navSignInTitle: 'Entrar / Cópia na nuvem',
    navAccountTitle: 'Conta',
    continueGoogle: 'Continuar com Google',
    orEmail: 'ou use e-mail e palavra-passe',
    tabSignIn: 'Entrar',
    tabRegister: 'Criar conta',
    signOutBtn: 'Sair',
    backupNowBtn: 'Sincronizar agora',
    restoreCloudBtn: 'Restaurar da nuvem',
    settingsCloudTitle: 'Conta na nuvem e cópia automática',
    settingsEnableBtn: 'Entrar / Ativar cópia na nuvem',
    aboutCloudTitle: 'Início de sessão opcional e cópia privada na nuvem',
    aboutCloudIntro: 'Pode usar o GeekTabs localmente sem conta. Ao iniciar sessão com Google ou e-mail, as suas Tarefas, Notas, Marcadores, Calendário e Definições são guardados automaticamente na nuvem com total privacidade.',
    aboutCloudMethodsTitle: 'Duas formas simples de entrar',
    aboutCloudMethods: [
      'Google num clique: clique em "Continuar com Google" sem registo prévio.',
      'E-mail e palavra-passe: crie conta uma vez, confirme o e-mail e entre em qualquer dispositivo.',
    ],
    aboutCloudBenefitsTitle: 'Benefícios',
    aboutCloudBenefits: [
      'Sem perda de dados ao limpar cookies ou histórico do navegador.',
      'Sincronização entre computador e telemóvel.',
      'Privacidade rigorosa: apenas a sua conta verificada acede aos seus dados.',
    ],
    aboutCloudCta: 'Entrar / Ativar cópia',
    aboutCloudManageCta: 'Gerir conta na nuvem',
  },
  Vietnamese: {
    ...EN,
    navSignIn: 'Đăng nhập',
    continueGoogle: 'Tiếp tục với Google',
    tabSignIn: 'Đăng nhập',
    tabRegister: 'Tạo tài khoản',
    signOutBtn: 'Đăng xuất',
    aboutCloudTitle: 'Đăng nhập tùy chọn & Sao lưu đám mây riêng tư',
    aboutCloudIntro: 'Bạn có thể dùng GeekTabs ngay không cần tài khoản. Nếu muốn tự động sao lưu Việc cần làm, Ghi chú, Dấu trang, Lịch và Cài đặt để tránh mất dữ liệu khi xóa trình duyệt hoặc đổi thiết bị, hãy đăng nhập bằng Google hoặc Email.',
  },
  Polish: {
    ...EN,
    navSignIn: 'Zaloguj się',
    continueGoogle: 'Kontynuuj z Google',
    tabSignIn: 'Zaloguj się',
    tabRegister: 'Utwórz konto',
    signOutBtn: 'Wyloguj się',
    aboutCloudTitle: 'Opcjonalne logowanie i prywatna kopia w chmurze',
    aboutCloudIntro: 'Możesz korzystać z GeekTabs lokalnie bez konta. Logując się przez Google lub e-mail, automatycznie zabezpieczasz Zadania, Notatki, Zakładki, Kalendarz i Ustawienia przed wyczyszczeniem przeglądarki.',
  },
  Danish: {
    ...EN,
    navSignIn: 'Log ind',
    continueGoogle: 'Fortsæt med Google',
    tabSignIn: 'Log ind',
    tabRegister: 'Opret konto',
    signOutBtn: 'Log ud',
    aboutCloudTitle: 'Valgfrit login og privat cloud-backup',
    aboutCloudIntro: 'GeekTabs virker lokalt uden konto. Logger du ind, sikkerhedskopieres Opgaver, Noter, Bogmærker, Kalender og Indstillinger automatisk og privat i skyen.',
  },
  Turkish: {
    ...EN,
    navSignIn: 'Giriş Yap',
    continueGoogle: 'Google ile devam et',
    tabSignIn: 'Giriş Yap',
    tabRegister: 'Hesap Oluştur',
    signOutBtn: 'Çıkış Yap',
    aboutCloudTitle: 'İsteğe Bağlı Giriş ve Özel Bulut Yedekleme',
    aboutCloudIntro: 'Hesap açmadan da GeekTabs’ı yerel olarak kullanabilirsiniz. Tarayıcı geçmişi silindiğinde veya cihaz değiştirdiğinizde verilerinizi korumak için Google veya E-posta ile giriş yaparak otomatik özel yedeklemeyi açabilirsiniz.',
  },
  Greek: {
    ...EN,
    navSignIn: 'Σύνδεση',
    continueGoogle: 'Συνέχεια με Google',
    tabSignIn: 'Σύνδεση',
    tabRegister: 'Δημιουργία λογαριασμού',
    signOutBtn: 'Αποσύνδεση',
    aboutCloudTitle: 'Προαιρετική σύνδεση & Ιδιωτικό Cloud Backup',
    aboutCloudIntro: 'Μπορείτε να χρησιμοποιήσετε το GeekTabs τοπικά χωρίς λογαριασμό. Συνδεόμενοι με Google ή Email διασφαλίζετε αυτόματα Εργασίες, Σημειώσεις, Σελιδοδείκτες, Ημερολόγιο και Ρυθμίσεις από διαγραφή δεδομένων περιηγητή.',
  },
};

export function getAuthStrings(language: string): AuthStrings {
  return AUTH_TRANSLATIONS[language] || AUTH_TRANSLATIONS.English;
}

export function formatAuthError(err: unknown, at: AuthStrings, language = 'English'): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  const isZh = language === 'Chinese' || language === 'Traditional Chinese';

  if (raw.includes('auth/popup-closed-by-user') || raw.includes('auth/cancelled-popup-request')) {
    return at.errPopupClosed;
  }
  if (raw.includes('auth/popup-blocked')) {
    return at.errPopupBlocked;
  }
  if (
    raw.includes('auth/invalid-credential') ||
    raw.includes('auth/wrong-password') ||
    raw.includes('auth/user-not-found')
  ) {
    return at.errInvalidCred;
  }
  if (raw.includes('auth/email-already-in-use')) {
    return at.errEmailInUse;
  }
  if (raw.includes('auth/weak-password')) {
    return at.errWeakPassword;
  }
  if (raw.includes('auth/invalid-email')) {
    return at.errInvalidEmail;
  }
  if (raw.includes('auth/too-many-requests')) {
    return at.errTooMany;
  }
  if (raw.includes('auth/operation-not-allowed')) {
    return at.errNotAllowed;
  }
  if (raw.includes('auth/unauthorized-domain')) {
    return isZh
      ? '当前域名尚未添加到 Firebase 授权域名列表，请在 Firebase Console → Authentication → Settings → Authorized domains 中添加此域名。'
      : 'This domain is not added to Firebase Authorized domains yet. Please add it in Firebase Console → Authentication → Settings.';
  }
  if (raw.includes('auth/network-request-failed')) {
    return isZh
      ? '网络连接失败，请检查网络或代理设置后重试。'
      : 'Network error while signing in. Please check your connection and try again.';
  }
  if (raw.includes('auth/account-exists-with-different-credential')) {
    return isZh
      ? '该邮箱已绑定其他登录方式，请使用原登录方式登录后重试。'
      : 'An account already exists with this email using a different sign-in method.';
  }

  if (raw.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as { error?: unknown };
      if (typeof parsed.error === 'string' && parsed.error.trim()) {
        if (parsed.error.includes('Missing or insufficient permissions')) {
          return isZh
            ? '云端权限校验未通过，请点击“立即同步上传”或退出后重新登录再试。'
            : 'Cloud backup permission check failed. Please click "Sync Now" or sign out and sign in again.';
        }
        return parsed.error;
      }
    } catch {
      // Fall through to generic handling
    }
  }

  if (raw.includes('Missing or insufficient permissions') || raw.includes('permission-denied')) {
    return isZh
      ? '云端权限校验未通过，请点击“立即同步上传”或退出后重新登录再试。'
      : 'Cloud backup permission check failed. Please click "Sync Now" or sign out and sign in again.';
  }

  return raw || at.statusError;
}


import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Check, Trash2, ListTodo, Pencil, X, Calendar, Flag, Users, CalendarDays, User, Briefcase, ShoppingBag, PanelLeft, PanelLeftClose, Folder, GripVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ConfirmModal from '../ConfirmModal';
import { GEEKTABS_STORAGE_SYNC_EVENT } from '../../hooks/useLocalStorage';
import {
  getWorkspaceCachedValue,
  hydrateWorkspaceStorage,
  saveWorkspaceBatch,
  saveWorkspaceValue,
} from '../../services/workspaceStorage';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  project: string; // Default section IDs or custom section IDs
  priority: 1 | 2 | 3 | 4; // 1 = High, 2 = Medium, 3 = Low, 4 = None
  description?: string;
}

export interface TodoSection {
  id: string;
  name: string;
  color: string;
}

const DEFAULT_PROJECTS: TodoSection[] = [
  { id: 'Today', name: 'Today', color: '#4f46e5' },
  { id: 'Personal', name: 'Personal', color: '#a855f7' },
  { id: 'Shopping', name: 'Shopping', color: '#f59e0b' },
  { id: 'Work', name: 'Work', color: '#6366f1' },
  { id: 'Meetings', name: 'Meetings', color: '#3b82f6' },
  { id: 'Events', name: 'Events', color: '#10b981' },
];

const DEFAULT_PROJECT_IDS = new Set(DEFAULT_PROJECTS.map((p) => p.id));
const SECTION_PALETTE = ['#4f46e5', '#2563eb', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

const getProjectIcon = (id: string, color?: string) => {
  switch (id) {
    case 'Today': return <Calendar size={16} className="text-[#4f46e5] fill-[#4f46e5]/10" />;
    case 'Personal': return <User size={16} className="text-purple-500 fill-purple-500/10" />;
    case 'Shopping': return <ShoppingBag size={16} className="text-amber-500 fill-amber-500/10" />;
    case 'Work': return <Briefcase size={16} className="text-indigo-500 fill-indigo-500/10" />;
    case 'Meetings': return <Users size={16} className="text-blue-500 fill-blue-500/10" />;
    case 'Events': return <CalendarDays size={16} className="text-emerald-500 fill-emerald-500/10" />;
    default: return <Folder size={16} style={{ color: color || '#4f46e5' }} />;
  }
};

const normalizeTodoSections = (rawSections: TodoSection[] | null | undefined, taskList: Task[]): TodoSection[] => {
  const customMap = new Map<string, TodoSection>();
  if (Array.isArray(rawSections)) {
    for (const sec of rawSections) {
      if (!sec || !sec.id || DEFAULT_PROJECT_IDS.has(sec.id)) continue;
      if (!customMap.has(sec.id)) {
        customMap.set(sec.id, {
          id: sec.id,
          name: sec.name || sec.id,
          color: sec.color || SECTION_PALETTE[customMap.size % SECTION_PALETTE.length],
        });
      }
    }
  }
  for (const task of taskList) {
    const pid = (task.project === 'Inbox' ? 'Work' : task.project) || 'Work';
    if (!DEFAULT_PROJECT_IDS.has(pid) && !customMap.has(pid)) {
      customMap.set(pid, {
        id: pid,
        name: pid,
        color: SECTION_PALETTE[customMap.size % SECTION_PALETTE.length],
      });
    }
  }
  return [...DEFAULT_PROJECTS, ...Array.from(customMap.values())];
};

const INITIAL_TASKS: Task[] = [
  { id: 't-work-1', text: 'register website', completed: false, project: 'Work', priority: 4 },
  { id: 't-work-2', text: 'English Version Soundtify', completed: false, project: 'Work', priority: 4 },
  { id: 't-work-3', text: 'payment translations', completed: false, project: 'Work', priority: 4 },
  { id: 't-work-4', text: 'this version add download icon and methods to save at desktop/phone for easy open', completed: false, project: 'Work', priority: 4 },
  { id: 't-work-5', text: 'alphwibes music website creation', completed: false, project: 'Work', priority: 4 },
  { id: 't-work-6', text: 'print on deman', completed: false, project: 'Work', priority: 4 },
  { id: 't-work-7', text: 'book writing', completed: false, project: 'Work', priority: 4 },
  { id: 't-work-8', text: 'tab website creation', description: 'complete tabs webstie', completed: false, project: 'Work', priority: 4 },
  { id: 't-work-9', text: 'ai prompt website', description: 'complete ai prmopt webstie set up', completed: false, project: 'Work', priority: 4 },
  { id: 't-work-10', text: 'substack chinese version', completed: false, project: 'Work', priority: 4 },
  { id: 't-shop-1', text: 'Wireless ergonomic desktop keyboard', completed: false, project: 'Shopping', priority: 3 },
  { id: 't-shop-2', text: 'USB-C high-speed Thunderbolt cable', completed: false, project: 'Shopping', priority: 4 },
  { id: 't-today-1', text: 'Daily planning and schedule review', completed: false, project: 'Today', priority: 2 },
  { id: 't-today-2', text: 'Check cloud workspace updates', completed: false, project: 'Today', priority: 3 },
  { id: 't-today-3', text: 'Organize bookmark shortcuts', completed: false, project: 'Today', priority: 4 },
  { id: 't-today-4', text: 'Client sync and call notes', completed: false, project: 'Today', priority: 2 },
  { id: 't-today-5', text: 'Network benchmark test', completed: false, project: 'Today', priority: 4 },
  { id: 't-today-6', text: 'Verify IPv6 reachability', completed: false, project: 'Today', priority: 4 },
  { id: 't-today-7', text: 'Update weekly milestone targets', completed: false, project: 'Today', priority: 3 },
  { id: 't-today-8', text: 'Check calendar world timezones', completed: false, project: 'Today', priority: 4 },
];

const PRIORITY_COLORS = {
  1: { border: 'border-red-500', text: 'text-red-500', bg: 'bg-red-500/10', hover: 'hover:bg-red-500/20' },
  2: { border: 'border-[#4f46e5]', text: 'text-[#4f46e5]', bg: 'bg-[#4f46e5]/10', hover: 'hover:bg-[#4f46e5]/20' },
  3: { border: 'border-sky-400', text: 'text-sky-400', bg: 'bg-sky-400/10', hover: 'hover:bg-sky-400/20' },
  4: { border: 'border-neutral-400 dark:border-neutral-600', text: 'text-neutral-500', bg: 'bg-neutral-500/10', hover: 'hover:bg-neutral-500/20' }
};

export interface TodoListProps {
  language?: string;
}

const TODO_T: Record<string, Record<string, string>> = {
  English: {
    title: 'Tasks Workspace',
    subtitle: 'Cloud Planner',
    inbox: 'Inbox',
    today: 'Today',
    personal: 'Personal',
    shopping: 'Shopping',
    work: 'Work',
    meetings: 'Meetings',
    events: 'Events',
    addTask: 'CREATE TASK',
    pending: 'tasks pending',
    noTasks: 'No tasks in this list.',
    addPlaceholder: 'What needs to be done?',
    descriptionPlaceholder: 'Description (optional)',
    cancel: 'CANCEL',
    save: 'SAVE',
    priority: 'Priority',
    sidebarHeader: 'Categories',
    remaining: 'remaining',
    taskSingular: 'task',
    taskPlural: 'tasks',
    noGoals: 'No Tasks in',
    clickToCreate: 'Click "CREATE TASK" to create one!',
    deleteTitle: 'Delete Task',
    deleteMessage: 'Are you sure you want to permanently delete this task?',
    taskName: 'Task name',
    description: 'Description',
    addNotes: 'Add notes or detailed description...',
    allLists: 'All Lists',
    addDescOptional: 'Add description (optional)',
  },
  Korean: {
    title: '할 일 관리',
    subtitle: '클라우드 플래너',
    inbox: '수신함',
    today: '오늘 할 일',
    personal: '개인',
    shopping: '쇼핑',
    work: '업무',
    meetings: '회의',
    events: '일정',
    addTask: '할 일 만들기',
    pending: '개 대기 중',
    noTasks: '할 일이 없습니다.',
    addPlaceholder: '어떤 일을 해야 하나요?',
    descriptionPlaceholder: '설명 (선택사항)',
    cancel: '취소',
    save: '저장',
    priority: '우선순위',
    sidebarHeader: '카테고리',
    remaining: '남음',
    taskSingular: '개',
    taskPlural: '개',
    noGoals: '할 일이 없습니다: ',
    clickToCreate: '할 일 만들기 버튼을 눌러 등록해 보세요!',
    deleteTitle: '할 일 삭제',
    deleteMessage: '이 할 일을 영구적으로 삭제하시겠습니까?',
    taskName: '할 일 이름',
    description: '설명',
    addNotes: '설명 또는 메모 추가...',
    allLists: '전체 목록',
    addDescOptional: '설명 추가 (선택사항)',
  },
  Spanish: {
    title: 'Área de Tareas',
    subtitle: 'Planificador en la nube',
    inbox: 'Bandeja de entrada',
    today: 'Hoy',
    personal: 'Personal',
    shopping: 'Compras',
    work: 'Trabajo',
    meetings: 'Reuniones',
    events: 'Eventos',
    addTask: 'CREAR TAREA',
    pending: 'tareas pendientes',
    noTasks: 'No hay tareas en esta lista.',
    addPlaceholder: '¿Qué se debe hacer?',
    descriptionPlaceholder: 'Descripción (opcional)',
    cancel: 'CANCELAR',
    save: 'GUARDAR',
    priority: 'Prioridad',
    sidebarHeader: 'Categorías',
    remaining: 'restantes',
    taskSingular: 'tarea',
    taskPlural: 'tareas',
    noGoals: 'Sin tareas en',
    clickToCreate: '¡Haz clic en CREAR TAREA para crear una!',
    deleteTitle: 'Eliminar tarea',
    deleteMessage: '¿Estás seguro de que deseas eliminar permanentemente esta tarea?',
    taskName: 'Nombre de la tarea',
    description: 'Descripción',
    addNotes: 'Agregar notas o descripción...',
    allLists: 'Todas las listas',
    addDescOptional: 'Añadir descripción (opcional)',
  },
  French: {
    title: 'Espace Tâches',
    subtitle: 'Planificateur Cloud',
    inbox: 'Boîte de réception',
    today: 'Aujourd\'hui',
    personal: 'Personnel',
    shopping: 'Achats',
    work: 'Travail',
    meetings: 'Réunions',
    events: 'Événements',
    addTask: 'CRÉER TÂCHE',
    pending: 'tâches en attente',
    noTasks: 'Aucune tâche dans cette liste.',
    addPlaceholder: 'Que faut-il faire ?',
    descriptionPlaceholder: 'Description (optionnel)',
    cancel: 'ANNULER',
    save: 'ENREGISTRER',
    priority: 'Priorité',
    sidebarHeader: 'Catégories',
    remaining: 'restantes',
    taskSingular: 'tâche',
    taskPlural: 'tâches',
    noGoals: 'Aucune tâche dans',
    clickToCreate: 'Cliquez sur CRÉER TÂCHE pour commencer !',
    deleteTitle: 'Supprimer la tâche',
    deleteMessage: 'Voulez-vous vraiment supprimer définitivement cette tâche ?',
    taskName: 'Nom de la tâche',
    description: 'Description',
    addNotes: 'Ajouter des notes ou une description...',
    allLists: 'Toutes les listes',
    addDescOptional: 'Ajouter une description (optionnel)',
  },
  German: {
    title: 'Aufgaben-Workspace',
    subtitle: 'Cloud-Planer',
    inbox: 'Posteingang',
    today: 'Heute',
    personal: 'Privat',
    shopping: 'Einkaufen',
    work: 'Arbeit',
    meetings: 'Besprechungen',
    events: 'Termine',
    addTask: 'AUFGABE ERSTELLEN',
    pending: 'Aufgaben offen',
    noTasks: 'Keine Aufgaben in dieser Liste.',
    addPlaceholder: 'Was gibt es zu tun?',
    descriptionPlaceholder: 'Beschreibung (optional)',
    cancel: 'ABBRECHEN',
    save: 'SPEICHERN',
    priority: 'Priorität',
    sidebarHeader: 'Kategorien',
    remaining: 'verbleibend',
    taskSingular: 'Aufgabe',
    taskPlural: 'Aufgaben',
    noGoals: 'Keine Aufgaben in',
    clickToCreate: 'Klicke auf AUFGABE ERSTELLEN, um eine zu erstellen!',
    deleteTitle: 'Aufgabe löschen',
    deleteMessage: 'Sind Sie sicher, dass Sie diese Aufgabe dauerhaft löschen möchten?',
    taskName: 'Aufgabenname',
    description: 'Beschreibung',
    addNotes: 'Notizen oder Beschreibung hinzufügen...',
    allLists: 'Alle Listen',
    addDescOptional: 'Beschreibung hinzufügen (optional)',
  },
  Chinese: {
    title: '任务空间',
    subtitle: '待办计划管理',
    inbox: '收件箱',
    today: '今天',
    personal: '个人',
    shopping: '购物',
    work: '工作',
    meetings: '会议',
    events: '事件',
    addTask: '新建任务',
    pending: '项待办',
    noTasks: '当前列表无待办任务。',
    addPlaceholder: '有什么需要做的？',
    descriptionPlaceholder: '备注描述 (选填)',
    addDescOptional: '添加描述 (选填)',
    cancel: '取消',
    save: '保存',
    priority: '优先级',
    sidebarHeader: '分类列表',
    remaining: '待完成',
    taskSingular: '个任务',
    taskPlural: '个任务',
    noGoals: '无待办任务在',
    clickToCreate: '点击新建任务来创建吧！',
    deleteTitle: '删除任务',
    deleteMessage: '您确定要永久删除该任务吗？',
    taskName: '任务名称',
    description: '备注',
    addNotes: '添加备注或详细描述...',
    allLists: '所有清单',
  },
  'Chinese Traditional': {
    title: '任務空間',
    subtitle: '待辦計畫管理',
    inbox: '收件匣',
    today: '今天',
    personal: '個人',
    shopping: '購物',
    work: '工作',
    meetings: '會議',
    events: '事件',
    addTask: '新增任務',
    pending: '項待辦',
    noTasks: '目前清單無待辦任務。',
    addPlaceholder: '有什麼需要做的？',
    descriptionPlaceholder: '備註說明 (選填)',
    addDescOptional: '新增說明 (選填)',
    cancel: '取消',
    save: '儲存',
    priority: '優先順序',
    sidebarHeader: '分類清單',
    remaining: '待完成',
    taskSingular: '個任務',
    taskPlural: '個任務',
    noGoals: '無待辦任務於',
    clickToCreate: '點擊「新增任務」來建立吧！',
    deleteTitle: '刪除任務',
    deleteMessage: '您確定要永久刪除此任務嗎？',
    taskName: '任務名稱',
    description: '備註',
    addNotes: '新增備註或詳細說明...',
    allLists: '所有清單',
  },
  Japanese: {
    title: 'タスク機能',
    subtitle: 'クラウドプランナー',
    inbox: 'インボックス',
    today: '今日',
    personal: 'プライベート',
    shopping: 'ショッピング',
    work: 'ワーク',
    meetings: '会議',
    events: 'イベント',
    addTask: 'タスクを作成',
    pending: '件の未完了タスク',
    noTasks: 'このカテゴリーのタスクはありません。',
    addPlaceholder: '何を行いますか？',
    descriptionPlaceholder: '説明 (任意)',
    cancel: 'キャンセル',
    save: '保存',
    priority: '優先度',
    sidebarHeader: 'カテゴリー',
    remaining: '残り',
    taskSingular: '件のタスク',
    taskPlural: '件のタスク',
    noGoals: 'タスクはありません：',
    clickToCreate: '「タスクを作成」から登録できます！',
    deleteTitle: 'タスクを削除',
    deleteMessage: 'このタスクを完全に削除してもよろしいですか？',
    taskName: 'タスク名',
    description: '説明',
    addNotes: 'メモまたは説明を追加...',
    allLists: 'すべてのリスト',
    addDescOptional: '説明を追加 (任意)',
  },
  Italian: {
    title: 'Spazio delle Attività',
    subtitle: 'Pianificatore Cloud',
    inbox: 'In arrivo',
    today: 'Oggi',
    personal: 'Personale',
    shopping: 'Spesa',
    work: 'Lavoro',
    meetings: 'Riunioni',
    events: 'Eventi',
    addTask: 'CREA ATTIVITÀ',
    pending: 'attività in sospeso',
    noTasks: 'Nessuna attività in questo elenco.',
    addPlaceholder: 'Cosa c\'è da fare?',
    descriptionPlaceholder: 'Descrizione (opzionale)',
    addDescOptional: 'Aggiungi descrizione (opzionale)',
    cancel: 'ANNULLA',
    save: 'SALVA',
    priority: 'Priorità',
    sidebarHeader: 'Categorie',
    remaining: 'rimanenti',
    taskSingular: 'attività',
    taskPlural: 'attività',
    noGoals: 'Nessun obiettivo in',
    clickToCreate: 'Fai clic su CREA ATTIVITÀ per crearne una!',
    deleteTitle: 'Elimina attività',
    deleteMessage: 'Sei sicuro di voler eliminare definitivamente questa attività?',
    taskName: 'Nome attività',
    description: 'Descrizione',
    addNotes: 'Aggiungi note o descrizione...',
    allLists: 'Tutti gli elenchi',
  },
  Russian: {
    title: 'Рабочее пространство',
    subtitle: 'Облачный планировщик',
    inbox: 'Входящие',
    today: 'Сегодня',
    personal: 'Личное',
    shopping: 'Покупки',
    work: 'Работа',
    meetings: 'Встречи',
    events: 'События',
    addTask: 'СОЗДАТЬ ЗАДАЧУ',
    pending: 'задач в списке',
    noTasks: 'В этом списке нет задач.',
    addPlaceholder: 'Что нужно сделать?',
    descriptionPlaceholder: 'Описание (необязательно)',
    addDescOptional: 'Добавить описание (необязательно)',
    cancel: 'ОТМЕНА',
    save: 'СОХРАНИТЬ',
    priority: 'Приоритет',
    sidebarHeader: 'Категории',
    remaining: 'осталось',
    taskSingular: 'задача',
    taskPlural: 'задач',
    noGoals: 'Нет целей в категории',
    clickToCreate: 'Нажмите «СОЗДАТЬ ЗАДАЧУ», чтобы создать ее!',
    deleteTitle: 'Удалить задачу',
    deleteMessage: 'Вы уверены, что хотите навсегда удалить эту задачу?',
    taskName: 'Название задачи',
    description: 'Описание',
    addNotes: 'Добавить примечания или описание...',
    allLists: 'Все списки',
  },
  Luxembourgish: {
    title: 'Aufgaben-Aarbechtsberäich',
    subtitle: 'Cloud Planner',
    inbox: 'Inbox',
    today: 'Haut',
    personal: 'Perséinlech',
    shopping: 'Akafen',
    work: 'Aarbecht',
    meetings: 'Versammlungen',
    events: 'Evenementer',
    addTask: 'AUFGAB ERSTELLEN',
    pending: 'Aufgaben am Waardestand',
    noTasks: 'Keng Aufgaben an dëser Lëscht.',
    addPlaceholder: 'Wat muss gemaach ginn?',
    descriptionPlaceholder: 'Beschreiwung (optional)',
    cancel: 'OFBRIECHEN',
    save: 'SPÄICHEREN',
    priority: 'Prioritéit',
    sidebarHeader: 'Kategorien',
    remaining: 'iwwereg',
    taskSingular: 'Aufgab',
    taskPlural: 'Aufgaben',
    noGoals: 'Keng Ziler an',
    clickToCreate: 'Klickt op AUFGAB ERSTELLEN fir een ze erstellen!',
    deleteTitle: 'Aufgab läschen',
    deleteMessage: 'Sidd Dir sécher, datt Dir dës Aufgab permanent läsche wëllt?',
    taskName: 'Aufgabennumm',
    description: 'Beschreiwung',
    addNotes: 'Notizen oder Beschreiwung derbäisetzen...',
    allLists: 'All Lëschten',
    addDescOptional: 'Beschreiwung derbäisetzen (optional)',
  },
  Dutch: {
    title: 'Takenwerkruimte',
    subtitle: 'Cloudplanner',
    inbox: 'Inbox',
    today: 'Vandaag',
    personal: 'Persoonlijk',
    shopping: 'Winkelen',
    work: 'Werk',
    meetings: 'Vergaderingen',
    events: 'Evenementen',
    addTask: 'TAAK MAKEN',
    pending: 'taken openstaand',
    noTasks: 'Geen taken in deze lijst.',
    addPlaceholder: 'Wat moet er gebeuren?',
    descriptionPlaceholder: 'Beschrijving (optioneel)',
    addDescOptional: 'Voeg beschrijving toe (optioneel)',
    cancel: 'ANNULEREN',
    save: 'OPSLAAN',
    priority: 'Prioriteit',
    sidebarHeader: 'Categorieën',
    remaining: 'resterend',
    taskSingular: 'taak',
    taskPlural: 'taken',
    noGoals: 'Geen taken in',
    clickToCreate: 'Klik op "TAAK MAKEN" om er een aan te maken!',
    deleteTitle: 'Taak verwijderen',
    deleteMessage: 'Weet u zeker dat u deze taak definitief wilt verwijderen?',
    taskName: 'Taaknaam',
    description: 'Beschrijving',
    addNotes: 'Notities of gedetailleerde beschrijving toevoegen...',
    allLists: 'Alle lijsten',
  },
  Swedish: {
    title: 'Uppgiftsyta',
    subtitle: 'Molnplanerare',
    inbox: 'Inkorg',
    today: 'Idag',
    personal: 'Privat',
    shopping: 'Shopping',
    work: 'Arbete',
    meetings: 'Möten',
    events: 'Händelser',
    addTask: 'SKAPA UPPGIFT',
    pending: 'uppgifter kvar',
    noTasks: 'Inga uppgifter i den här listan.',
    addPlaceholder: 'Vad behöver göras?',
    descriptionPlaceholder: 'Beskrivning (valfritt)',
    addDescOptional: 'Lägg till beskrivning (valfritt)',
    cancel: 'AVBRYT',
    save: 'SPARA',
    priority: 'Prioritet',
    sidebarHeader: 'Kategorier',
    remaining: 'kvar',
    taskSingular: 'uppgift',
    taskPlural: 'uppgifter',
    noGoals: 'Inga uppgifter i',
    clickToCreate: 'Klicka på "SKAPA UPPGIFT" för att skapa en!',
    deleteTitle: 'Ta bort uppgift',
    deleteMessage: 'Är du säker på att du vill ta bort den här uppgiften permanent?',
    taskName: 'Uppgiftsnamn',
    description: 'Beskrivning',
    addNotes: 'Lägg till anteckningar eller beskrivning...',
    allLists: 'Alla listor',
  },
  Finnish: {
    title: 'Tehtävätila',
    subtitle: 'Pilvisuunnittelija',
    inbox: 'Saapuneet',
    today: 'Tänään',
    personal: 'Henkilökohtainen',
    shopping: 'Ostokset',
    work: 'Työ',
    meetings: 'Kokoukset',
    events: 'Tapahtumat',
    addTask: 'LUO TEHTÄVÄ',
    pending: 'tehtävää kesken',
    noTasks: 'Tässä listassa ei ole tehtäviä.',
    addPlaceholder: 'Mitä pitää tehdä?',
    descriptionPlaceholder: 'Kuvaus (valinnainen)',
    addDescOptional: 'Lisää kuvaus (valinnainen)',
    cancel: 'PERUUTA',
    save: 'TALLENNA',
    priority: 'Prioriteetti',
    sidebarHeader: 'Kategoriat',
    remaining: 'jäljellä',
    taskSingular: 'tehtävä',
    taskPlural: 'tehtävää',
    noGoals: 'Ei tehtäviä kohteessa',
    clickToCreate: 'Napsauta "LUO TEHTÄVÄ" luodaksesi uuden!',
    deleteTitle: 'Poista tehtävä',
    deleteMessage: 'Haluatko varmasti poistaa tämän tehtävän pysyvästi?',
    taskName: 'Tehtävän nimi',
    description: 'Kuvaus',
    addNotes: 'Lisää muistiinpanoja tai kuvaus...',
    allLists: 'Kaikki listat',
  },
  Hindi: {
    title: 'कार्य क्षेत्र',
    subtitle: 'क्लाउड प्लानर',
    inbox: 'इनबॉक्स',
    today: 'आज',
    personal: 'व्यक्तिगत',
    shopping: 'खरीदारी',
    work: 'कार्य',
    meetings: 'बैठकें',
    events: 'कार्यक्रम',
    addTask: 'कार्य बनाएँ',
    pending: 'लंबित कार्य',
    noTasks: 'इस सूची में कोई कार्य नहीं है।',
    addPlaceholder: 'क्या करना है?',
    descriptionPlaceholder: 'विवरण (वैकल्पिक)',
    addDescOptional: 'विवरण जोड़ें (वैकल्पिक)',
    cancel: 'रद्द करें',
    save: 'सहेजें',
    priority: 'प्राथमिकता',
    sidebarHeader: 'श्रेणियाँ',
    remaining: 'शेष',
    taskSingular: 'कार्य',
    taskPlural: 'कार्य',
    noGoals: 'इसमें कोई कार्य नहीं:',
    clickToCreate: 'नया बनाने के लिए "कार्य बनाएँ" पर क्लिक करें!',
    deleteTitle: 'कार्य हटाएँ',
    deleteMessage: 'क्या आप वाकई इस कार्य को स्थायी रूप से हटाना चाहते हैं?',
    taskName: 'कार्य का नाम',
    description: 'विवरण',
    addNotes: 'नोट्स या विस्तृत विवरण जोड़ें...',
    allLists: 'सभी सूचियाँ',
  },
  Norwegian: {
    title: 'Oppgaveområde',
    subtitle: 'Skyplanlegger',
    inbox: 'Innboks',
    today: 'I dag',
    personal: 'Personlig',
    shopping: 'Shopping',
    work: 'Arbeid',
    meetings: 'Møter',
    events: 'Hendelser',
    addTask: 'OPPRETT OPPGAVE',
    pending: 'ventende oppgaver',
    noTasks: 'Ingen oppgaver i denne listen.',
    addPlaceholder: 'Hva må gjøres?',
    descriptionPlaceholder: 'Beskrivelse (valgfritt)',
    addDescOptional: 'Legg til beskrivelse (valgfritt)',
    cancel: 'AVBRYT',
    save: 'LAGRE',
    priority: 'Prioritet',
    sidebarHeader: 'Kategorier',
    remaining: 'gjenstår',
    taskSingular: 'oppgave',
    taskPlural: 'oppgaver',
    noGoals: 'Ingen oppgaver i',
    clickToCreate: 'Klikk på "OPPRETT OPPGAVE" for å lage en!',
    deleteTitle: 'Slett oppgave',
    deleteMessage: 'Er du sikker på at du vil slette denne oppgaven permanent?',
    taskName: 'Oppgavenavn',
    description: 'Beskrivelse',
    addNotes: 'Legg til notater eller beskrivelse...',
    allLists: 'Alle lister',
  },
  Thai: {
    title: 'พื้นที่จัดการงาน',
    subtitle: 'ตัววางแผนคลาวด์',
    inbox: 'กล่องขาเข้า',
    today: 'วันนี้',
    personal: 'ส่วนตัว',
    shopping: 'ช้อปปิ้ง',
    work: 'งาน',
    meetings: 'การประชุม',
    events: 'กิจกรรม',
    addTask: 'สร้างงาน',
    pending: 'งานที่ค้างอยู่',
    noTasks: 'ไม่มีงานในรายการนี้',
    addPlaceholder: 'มีอะไรที่ต้องทำบ้าง?',
    descriptionPlaceholder: 'คำอธิบาย (ไม่บังคับ)',
    addDescOptional: 'เพิ่มคำอธิบาย (ไม่บังคับ)',
    cancel: 'ยกเลิก',
    save: 'บันทึก',
    priority: 'ลำดับความสำคัญ',
    sidebarHeader: 'หมวดหมู่',
    remaining: 'คงเหลือ',
    taskSingular: 'งาน',
    taskPlural: 'งาน',
    noGoals: 'ไม่มีงานใน',
    clickToCreate: 'คลิก "สร้างงาน" เพื่อสร้างรายการใหม่!',
    deleteTitle: 'ลบงาน',
    deleteMessage: 'คุณแน่ใจหรือไม่ว่าต้องการลบงานนี้อย่างถาวร?',
    taskName: 'ชื่องาน',
    description: 'คำอธิบาย',
    addNotes: 'เพิ่มบันทึกหรือรายละเอียด...',
    allLists: 'รายการทั้งหมด',
  },
  Portuguese: {
    title: 'Área de Tarefas',
    subtitle: 'Agenda na Nuvem',
    inbox: 'Caixa de Entrada',
    today: 'Hoje',
    personal: 'Pessoal',
    shopping: 'Compras',
    work: 'Trabalho',
    meetings: 'Reuniões',
    events: 'Eventos',
    addTask: 'CRIAR TAREFA',
    pending: 'tarefas pendentes',
    noTasks: 'Nenhuma tarefa nesta lista.',
    addPlaceholder: 'O que precisa de ser feito?',
    descriptionPlaceholder: 'Descrição (opcional)',
    addDescOptional: 'Adicionar descrição (opcional)',
    cancel: 'CANCELAR',
    save: 'GUARDAR',
    priority: 'Prioridade',
    sidebarHeader: 'Categorias',
    remaining: 'restantes',
    taskSingular: 'tarefa',
    taskPlural: 'tarefas',
    noGoals: 'Nenhuma tarefa em',
    clickToCreate: 'Clique em "CRIAR TAREFA" para adicionar uma!',
    deleteTitle: 'Eliminar Tarefa',
    deleteMessage: 'Tem a certeza de que deseja eliminar permanentemente esta tarefa?',
    taskName: 'Nome da Tarefa',
    description: 'Descrição',
    addNotes: 'Adicionar notas ou descrição...',
    allLists: 'Todas as Listas',
  },
  Vietnamese: {
    title: 'Không gian công việc',
    subtitle: 'Trình lập kế hoạch đám mây',
    inbox: 'Hộp thư đến',
    today: 'Hôm nay',
    personal: 'Cá nhân',
    shopping: 'Mua sắm',
    work: 'Công việc',
    meetings: 'Cuộc họp',
    events: 'Sự kiện',
    addTask: 'TẠO CÔNG VIỆC',
    pending: 'việc đang chờ',
    noTasks: 'Không có công việc nào trong danh sách này.',
    addPlaceholder: 'Cần làm gì?',
    descriptionPlaceholder: 'Mô tả (tùy chọn)',
    addDescOptional: 'Thêm mô tả (tùy chọn)',
    cancel: 'HỦY',
    save: 'LƯU',
    priority: 'Mức độ ưu tiên',
    sidebarHeader: 'Danh mục',
    remaining: 'còn lại',
    taskSingular: 'công việc',
    taskPlural: 'công việc',
    noGoals: 'Không có công việc trong',
    clickToCreate: 'Nhấp vào "TẠO CÔNG VIỆC" để thêm mới!',
    deleteTitle: 'Xóa công việc',
    deleteMessage: 'Bạn có chắc chắn muốn xóa vĩnh viễn công việc này không?',
    taskName: 'Tên công việc',
    description: 'Mô tả',
    addNotes: 'Thêm ghi chú hoặc mô tả...',
    allLists: 'Tất cả danh sách',
  },
  Polish: {
    title: 'Przestrzeń Zadań',
    subtitle: 'Planer w Chmurze',
    inbox: 'Odebrane',
    today: 'Dzisiaj',
    personal: 'Osobiste',
    shopping: 'Zakupy',
    work: 'Praca',
    meetings: 'Spotkania',
    events: 'Wydarzenia',
    addTask: 'UTWÓRZ ZADANIE',
    pending: 'oczekujących zadań',
    noTasks: 'Brak zadań na tej liście.',
    addPlaceholder: 'Co trzeba zrobić?',
    descriptionPlaceholder: 'Opis (opcjonalnie)',
    addDescOptional: 'Dodaj opis (opcjonalnie)',
    cancel: 'ANULUJ',
    save: 'ZAPISZ',
    priority: 'Priorytet',
    sidebarHeader: 'Kategorie',
    remaining: 'pozostało',
    taskSingular: 'zadanie',
    taskPlural: 'zadań',
    noGoals: 'Brak zadań w',
    clickToCreate: 'Kliknij „UTWÓRZ ZADANIE”, aby dodać nowe!',
    deleteTitle: 'Usuń zadanie',
    deleteMessage: 'Czy na pewno chcesz trwale usunąć to zadanie?',
    taskName: 'Nazwa zadania',
    description: 'Opis',
    addNotes: 'Dodaj notatki lub opis...',
    allLists: 'Wszystkie listy',
  },
  Danish: {
    title: 'Opgaveområde',
    subtitle: 'Cloud-planlægger',
    inbox: 'Indbakke',
    today: 'I dag',
    personal: 'Personligt',
    shopping: 'Indkøb',
    work: 'Arbejde',
    meetings: 'Møder',
    events: 'Begivenheder',
    addTask: 'OPRET OPGAVE',
    pending: 'afventende opgaver',
    noTasks: 'Ingen opgaver på denne liste.',
    addPlaceholder: 'Hvad skal der gøres?',
    descriptionPlaceholder: 'Beskrivelse (valgfri)',
    addDescOptional: 'Tilføj beskrivelse (valgfri)',
    cancel: 'ANNULLER',
    save: 'GEM',
    priority: 'Prioritet',
    sidebarHeader: 'Kategorier',
    remaining: 'tilbage',
    taskSingular: 'opgave',
    taskPlural: 'opgaver',
    noGoals: 'Ingen opgaver i',
    clickToCreate: 'Klik på "OPRET OPGAVE" for at oprette en!',
    deleteTitle: 'Slet opgave',
    deleteMessage: 'Er du sikker på, at du vil slette denne opgave permanent?',
    taskName: 'Opgavenavn',
    description: 'Beskrivelse',
    addNotes: 'Tilføj noter eller beskrivelse...',
    allLists: 'Alle lister',
  },
  Turkish: {
    title: 'Görev Alanı',
    subtitle: 'Bulut Planlayıcı',
    inbox: 'Gelen Kutusu',
    today: 'Bugün',
    personal: 'Kişisel',
    shopping: 'Alışveriş',
    work: 'İş',
    meetings: 'Toplantılar',
    events: 'Etkinlikler',
    addTask: 'GÖREV OLUŞTUR',
    pending: 'bekleyen görev',
    noTasks: 'Bu listede görev yok.',
    addPlaceholder: 'Ne yapılması gerekiyor?',
    descriptionPlaceholder: 'Açıklama (isteğe bağlı)',
    addDescOptional: 'Açıklama ekle (isteğe bağlı)',
    cancel: 'İPTAL',
    save: 'KAYDET',
    priority: 'Öncelik',
    sidebarHeader: 'Kategoriler',
    remaining: 'kalan',
    taskSingular: 'görev',
    taskPlural: 'görev',
    noGoals: 'Burada görev yok:',
    clickToCreate: 'Eklemek için "GÖREV OLUŞTUR"a tıklayın!',
    deleteTitle: 'Görevi Sil',
    deleteMessage: 'Bu görevi kalıcı olarak silmek istediğinizden emin misiniz?',
    taskName: 'Görev Adı',
    description: 'Açıklama',
    addNotes: 'Not veya açıklama ekle...',
    allLists: 'Tüm Listeler',
  },
  Greek: {
    title: 'Χώρος Εργασιών',
    subtitle: 'Οργανωτής Cloud',
    inbox: 'Εισερχόμενα',
    today: 'Σήμερα',
    personal: 'Προσωπικά',
    shopping: 'Αγορές',
    work: 'Εργασία',
    meetings: 'Συναντήσεις',
    events: 'Εκδηλώσεις',
    addTask: 'ΔΗΜΙΟΥΡΓΙΑ ΕΡΓΑΣΙΑΣ',
    pending: 'εκκρεμείς εργασίες',
    noTasks: 'Δεν υπάρχουν εργασίες σε αυτήν τη λίστα.',
    addPlaceholder: 'Τι πρέπει να γίνει;',
    descriptionPlaceholder: 'Περιγραφή (προαιρετικό)',
    addDescOptional: 'Προσθήκη περιγραφής (προαιρετικό)',
    cancel: 'ΑΚΥΡΩΣΗ',
    save: 'ΑΠΟΘΗΚΕΥΣΗ',
    priority: 'Προτεραιότητα',
    sidebarHeader: 'Κατηγορίες',
    remaining: 'υπολείπονται',
    taskSingular: 'εργασία',
    taskPlural: 'εργασίες',
    noGoals: 'Δεν υπάρχουν εργασίες στο',
    clickToCreate: 'Κάντε κλικ στο «ΔΗΜΙΟΥΡΓΙΑ ΕΡΓΑΣΙΑΣ» για να προσθέσετε μία!',
    deleteTitle: 'Διαγραφή εργασίας',
    deleteMessage: 'Είστε βέβαιοι ότι θέλετε να διαγράψετε οριστικά αυτήν την εργασία;',
    taskName: 'Όνομα εργασίας',
    description: 'Περιγραφή',
    addNotes: 'Προσθήκη σημειώσεων ή περιγραφής...',
    allLists: 'Όλες οι λίστες',
  },
  Belgum: {
    title: 'Takenruimte',
    subtitle: 'Cloud-planner',
    inbox: 'Postvak IN',
    today: 'Vandaag',
    personal: 'Persoonlijk',
    shopping: 'Boodschappen',
    work: 'Werk',
    meetings: 'Vergaderingen',
    events: 'Afspraken',
    addTask: 'TAAK TOEVOEGEN',
    pending: 'openstaande taken',
    noTasks: 'Geen taken in deze lijst.',
    addPlaceholder: 'Wat moet er gebeuren?',
    descriptionPlaceholder: 'Beschrijving (optioneel)',
    addDescOptional: 'Beschrijving toevoegen (optioneel)',
    cancel: 'ANNULEREN',
    save: 'OPSLAAN',
    priority: 'Prioriteit',
    sidebarHeader: 'Categorieën',
    remaining: 'resterend',
    taskSingular: 'taak',
    taskPlural: 'taken',
    noGoals: 'Geen taken in',
    clickToCreate: 'Klik op "TAAK TOEVOEGEN" om er een aan te maken!',
    deleteTitle: 'Taak verwijderen',
    deleteMessage: 'Weet u zeker dat u deze taak definitief wilt verwijderen?',
    taskName: 'Taaknaam',
    description: 'Beschrijving',
    addNotes: 'Notities of beschrijving toevoegen...',
    allLists: 'Alle lijsten',
  },
};

const TODO_EXTRA_T: Record<string, {
  closeSidebar: string;
  hideSidebar: string;
  showSidebar: string;
  toggleSidebar: string;
  markComplete: string;
  markIncomplete: string;
  editTaskTitle: string;
  editTaskBtn: string;
  deleteTaskBtn: string;
  closeEditModal: string;
  deleteConfirmBtn: string;
  newBtn: string;
  addSectionTitle: string;
  sectionNamePlaceholder: string;
  createBtn: string;
  manageSectionTitle: string;
  manageSectionMsg: string;
  editSectionBtn: string;
  deleteSectionBtn: string;
  saveSectionTitle: string;
  cancelEditTitle: string;
}> = {
  English: { closeSidebar: 'Close sidebar', hideSidebar: 'Hide sidebar', showSidebar: 'Show sidebar', toggleSidebar: 'Toggle sidebar', markComplete: 'Mark complete', markIncomplete: 'Mark incomplete', editTaskTitle: 'Edit Task', editTaskBtn: 'Edit task', deleteTaskBtn: 'Delete task', closeEditModal: 'Close edit modal', deleteConfirmBtn: 'Delete', newBtn: 'New', addSectionTitle: 'Add Category', sectionNamePlaceholder: 'Category name...', createBtn: 'CREATE', manageSectionTitle: 'Category Options', manageSectionMsg: 'Do you want to edit or delete this category?', editSectionBtn: 'Edit', deleteSectionBtn: 'Delete', saveSectionTitle: 'Save category', cancelEditTitle: 'Cancel edit' },
  Chinese: { closeSidebar: '关闭侧边栏', hideSidebar: '隐藏侧边栏', showSidebar: '显示侧边栏', toggleSidebar: '切换侧边栏', markComplete: '标记为已完成', markIncomplete: '标记为未完成', editTaskTitle: '编辑任务', editTaskBtn: '编辑任务', deleteTaskBtn: '删除任务', closeEditModal: '关闭编辑弹窗', deleteConfirmBtn: '删除', newBtn: '新建', addSectionTitle: '添加分类', sectionNamePlaceholder: '分类名称...', createBtn: '创建', manageSectionTitle: '分类选项', manageSectionMsg: '您想编辑还是删除此分类？', editSectionBtn: '编辑', deleteSectionBtn: '删除', saveSectionTitle: '保存分类', cancelEditTitle: '取消编辑' },
  'Chinese Traditional': { closeSidebar: '關閉側邊欄', hideSidebar: '隱藏側邊欄', showSidebar: '顯示側邊欄', toggleSidebar: '切換側邊欄', markComplete: '標記為已完成', markIncomplete: '標記為未完成', editTaskTitle: '編輯任務', editTaskBtn: '編輯任務', deleteTaskBtn: '刪除任務', closeEditModal: '關閉編輯視窗', deleteConfirmBtn: '刪除', newBtn: '新增', addSectionTitle: '新增分類', sectionNamePlaceholder: '分類名稱...', createBtn: '建立', manageSectionTitle: '分類選項', manageSectionMsg: '您要編輯或刪除此分類嗎？', editSectionBtn: '編輯', deleteSectionBtn: '刪除', saveSectionTitle: '儲存分類', cancelEditTitle: '取消編輯' },
  Spanish: { closeSidebar: 'Cerrar barra lateral', hideSidebar: 'Ocultar barra lateral', showSidebar: 'Mostrar barra lateral', toggleSidebar: 'Alternar barra lateral', markComplete: 'Marcar como completada', markIncomplete: 'Marcar como incompleta', editTaskTitle: 'Editar tarea', editTaskBtn: 'Editar tarea', deleteTaskBtn: 'Eliminar tarea', closeEditModal: 'Cerrar ventana de edición', deleteConfirmBtn: 'Eliminar', newBtn: 'Nueva', addSectionTitle: 'Añadir categoría', sectionNamePlaceholder: 'Nombre de categoría...', createBtn: 'CREAR', manageSectionTitle: 'Opciones de categoría', manageSectionMsg: '¿Deseas editar o eliminar esta categoría?', editSectionBtn: 'Editar', deleteSectionBtn: 'Eliminar', saveSectionTitle: 'Guardar categoría', cancelEditTitle: 'Cancelar edición' },
  French: { closeSidebar: 'Fermer le panneau', hideSidebar: 'Masquer le panneau', showSidebar: 'Afficher le panneau', toggleSidebar: 'Basculer le panneau', markComplete: 'Marquer comme terminée', markIncomplete: 'Marquer comme non terminée', editTaskTitle: 'Modifier la tâche', editTaskBtn: 'Modifier la tâche', deleteTaskBtn: 'Supprimer la tâche', closeEditModal: 'Fermer la fenêtre d’édition', deleteConfirmBtn: 'Supprimer', newBtn: 'Nouveau', addSectionTitle: 'Ajouter une catégorie', sectionNamePlaceholder: 'Nom de catégorie...', createBtn: 'CRÉER', manageSectionTitle: 'Options de catégorie', manageSectionMsg: 'Voulez-vous modifier ou supprimer cette catégorie ?', editSectionBtn: 'Modifier', deleteSectionBtn: 'Supprimer', saveSectionTitle: 'Enregistrer', cancelEditTitle: 'Annuler' },
  German: { closeSidebar: 'Seitenleiste schließen', hideSidebar: 'Seitenleiste ausblenden', showSidebar: 'Seitenleiste einblenden', toggleSidebar: 'Seitenleiste umschalten', markComplete: 'Als erledigt markieren', markIncomplete: 'Als unerledigt markieren', editTaskTitle: 'Aufgabe bearbeiten', editTaskBtn: 'Aufgabe bearbeiten', deleteTaskBtn: 'Aufgabe löschen', closeEditModal: 'Bearbeitungsfenster schließen', deleteConfirmBtn: 'Löschen', newBtn: 'Neu', addSectionTitle: 'Kategorie hinzufügen', sectionNamePlaceholder: 'Kategoriename...', createBtn: 'ERSTELLEN', manageSectionTitle: 'Kategorieoptionen', manageSectionMsg: 'Möchten Sie diese Kategorie bearbeiten oder löschen?', editSectionBtn: 'Bearbeiten', deleteSectionBtn: 'Löschen', saveSectionTitle: 'Speichern', cancelEditTitle: 'Abbrechen' },
  Japanese: { closeSidebar: 'サイドバーを閉じる', hideSidebar: 'サイドバーを隠す', showSidebar: 'サイドバーを表示', toggleSidebar: 'サイドバーを切り替え', markComplete: '完了にする', markIncomplete: '未完了に戻す', editTaskTitle: 'タスクを編集', editTaskBtn: 'タスクを編集', deleteTaskBtn: 'タスクを削除', closeEditModal: '編集モーダルを閉じる', deleteConfirmBtn: '削除', newBtn: '新規', addSectionTitle: 'カテゴリを追加', sectionNamePlaceholder: 'カテゴリ名...', createBtn: '作成', manageSectionTitle: 'カテゴリ設定', manageSectionMsg: 'このカテゴリを編集または削除しますか？', editSectionBtn: '編集', deleteSectionBtn: '削除', saveSectionTitle: '保存', cancelEditTitle: 'キャンセル' },
  Korean: { closeSidebar: '사이드바 닫기', hideSidebar: '사이드바 숨기기', showSidebar: '사이드바 표시', toggleSidebar: '사이드바 전환', markComplete: '완료로 표시', markIncomplete: '미완료로 표시', editTaskTitle: '할 일 수정', editTaskBtn: '할 일 수정', deleteTaskBtn: '할 일 삭제', closeEditModal: '수정 창 닫기', deleteConfirmBtn: '삭제', newBtn: '새로 만들기', addSectionTitle: '카테고리 추가', sectionNamePlaceholder: '카테고리 이름...', createBtn: '만들기', manageSectionTitle: '카테고리 옵션', manageSectionMsg: '이 카테고리를 수정하거나 삭제하시겠습니까?', editSectionBtn: '수정', deleteSectionBtn: '삭제', saveSectionTitle: '저장', cancelEditTitle: '취소' },
  Italian: { closeSidebar: 'Chiudi barra laterale', hideSidebar: 'Nascondi barra laterale', showSidebar: 'Mostra barra laterale', toggleSidebar: 'Attiva/disattiva barra laterale', markComplete: 'Segna come completata', markIncomplete: 'Segna come incompleta', editTaskTitle: 'Modifica attività', editTaskBtn: 'Modifica attività', deleteTaskBtn: 'Elimina attività', closeEditModal: 'Chiudi finestra di modifica', deleteConfirmBtn: 'Elimina', newBtn: 'Nuova', addSectionTitle: 'Aggiungi categoria', sectionNamePlaceholder: 'Nome categoria...', createBtn: 'CREA', manageSectionTitle: 'Opzioni categoria', manageSectionMsg: 'Vuoi modificare o eliminare questa categoria?', editSectionBtn: 'Modifica', deleteSectionBtn: 'Elimina', saveSectionTitle: 'Salva', cancelEditTitle: 'Annulla' },
  Russian: { closeSidebar: 'Закрыть панель', hideSidebar: 'Скрыть панель', showSidebar: 'Показать панель', toggleSidebar: 'Переключить панель', markComplete: 'Отметить выполненной', markIncomplete: 'Отметить невыполненной', editTaskTitle: 'Редактировать задачу', editTaskBtn: 'Редактировать задачу', deleteTaskBtn: 'Удалить задачу', closeEditModal: 'Закрыть окно редактирования', deleteConfirmBtn: 'Удалить', newBtn: 'Создать', addSectionTitle: 'Добавить категорию', sectionNamePlaceholder: 'Название категории...', createBtn: 'СОЗДАТЬ', manageSectionTitle: 'Настройки категории', manageSectionMsg: 'Редактировать или удалить эту категорию?', editSectionBtn: 'Изменить', deleteSectionBtn: 'Удалить', saveSectionTitle: 'Сохранить', cancelEditTitle: 'Отмена' },
  Luxembourgish: { closeSidebar: 'Säiteläischt zoumaachen', hideSidebar: 'Säiteläischt verstoppen', showSidebar: 'Säiteläischt weisen', toggleSidebar: 'Säiteläischt ëmschalten', markComplete: 'Als fäerdeg markéieren', markIncomplete: 'Als net fäerdeg markéieren', editTaskTitle: 'Aufgab änneren', editTaskBtn: 'Aufgab änneren', deleteTaskBtn: 'Aufgab läschen', closeEditModal: 'Beaarbechtungsfënster zoumaachen', deleteConfirmBtn: 'Läschen', newBtn: 'Nei', addSectionTitle: 'Kategorie derbäisetzen', sectionNamePlaceholder: 'Kategorienumm...', createBtn: 'ERSTELLEN', manageSectionTitle: 'Kategorie-Optiounen', manageSectionMsg: 'Wëllt Dir dës Kategorie änneren oder läschen?', editSectionBtn: 'Änneren', deleteSectionBtn: 'Läschen', saveSectionTitle: 'Späicheren', cancelEditTitle: 'Ofbriechen' },
  Dutch: { closeSidebar: 'Zijbalk sluiten', hideSidebar: 'Zijbalk verbergen', showSidebar: 'Zijbalk tonen', toggleSidebar: 'Zijbalk wisselen', markComplete: 'Markeren als voltooid', markIncomplete: 'Markeren als onvoltooid', editTaskTitle: 'Taak bewerken', editTaskBtn: 'Taak bewerken', deleteTaskBtn: 'Taak verwijderen', closeEditModal: 'Bewerkvenster sluiten', deleteConfirmBtn: 'Verwijderen', newBtn: 'Nieuw', addSectionTitle: 'Categorie toevoegen', sectionNamePlaceholder: 'Categorienaam...', createBtn: 'MAKEN', manageSectionTitle: 'Categorie-opties', manageSectionMsg: 'Wilt u deze categorie bewerken of verwijderen?', editSectionBtn: 'Bewerken', deleteSectionBtn: 'Verwijderen', saveSectionTitle: 'Opslaan', cancelEditTitle: 'Annuleren' },
  Swedish: { closeSidebar: 'Stäng sidopanel', hideSidebar: 'Dölj sidopanel', showSidebar: 'Visa sidopanel', toggleSidebar: 'Växla sidopanel', markComplete: 'Markera som klar', markIncomplete: 'Markera som ej klar', editTaskTitle: 'Redigera uppgift', editTaskBtn: 'Redigera uppgift', deleteTaskBtn: 'Ta bort uppgift', closeEditModal: 'Stäng redigeringsfönster', deleteConfirmBtn: 'Ta bort', newBtn: 'Ny', addSectionTitle: 'Lägg till kategori', sectionNamePlaceholder: 'Kategorinamn...', createBtn: 'SKAPA', manageSectionTitle: 'Kategorialternativ', manageSectionMsg: 'Vill du redigera eller ta bort denna kategori?', editSectionBtn: 'Redigera', deleteSectionBtn: 'Ta bort', saveSectionTitle: 'Spara', cancelEditTitle: 'Avbryt' },
  Finnish: { closeSidebar: 'Sulje sivupalkki', hideSidebar: 'Piilota sivupalkki', showSidebar: 'Näytä sivupalkki', toggleSidebar: 'Vaihda sivupalkki', markComplete: 'Merkitse valmiiksi', markIncomplete: 'Merkitse keskeneräiseksi', editTaskTitle: 'Muokkaa tehtävää', editTaskBtn: 'Muokkaa tehtävää', deleteTaskBtn: 'Poista tehtävä', closeEditModal: 'Sulje muokkausikkuna', deleteConfirmBtn: 'Poista', newBtn: 'Uusi', addSectionTitle: 'Lisää luokka', sectionNamePlaceholder: 'Luokan nimi...', createBtn: 'LUO', manageSectionTitle: 'Luokan asetukset', manageSectionMsg: 'Haluatko muokata tai poistaa tämän luokan?', editSectionBtn: 'Muokkaa', deleteSectionBtn: 'Poista', saveSectionTitle: 'Tallenna', cancelEditTitle: 'Peruuta' },
  Hindi: { closeSidebar: 'साइडबार बंद करें', hideSidebar: 'साइडबार छिपाएँ', showSidebar: 'साइडबार दिखाएँ', toggleSidebar: 'साइडबार टॉगल करें', markComplete: 'पूर्ण चिह्नित करें', markIncomplete: 'अपूर्ण चिह्नित करें', editTaskTitle: 'कार्य संपादित करें', editTaskBtn: 'कार्य संपादित करें', deleteTaskBtn: 'कार्य हटाएँ', closeEditModal: 'संपादन विंडो बंद करें', deleteConfirmBtn: 'हटाएँ', newBtn: 'नया', addSectionTitle: 'श्रेणी जोड़ें', sectionNamePlaceholder: 'श्रेणी का नाम...', createBtn: 'बनाएँ', manageSectionTitle: 'श्रेणी विकल्प', manageSectionMsg: 'क्या आप इस श्रेणी को संपादित या हटाना चाहते हैं?', editSectionBtn: 'संपादित करें', deleteSectionBtn: 'हटाएँ', saveSectionTitle: 'सहेजें', cancelEditTitle: 'रद्द करें' },
  Norwegian: { closeSidebar: 'Lukk sidefelt', hideSidebar: 'Skjul sidefelt', showSidebar: 'Vis sidefelt', toggleSidebar: 'Veksle sidefelt', markComplete: 'Merk som fullført', markIncomplete: 'Merk som ufullført', editTaskTitle: 'Rediger oppgave', editTaskBtn: 'Rediger oppgave', deleteTaskBtn: 'Slett oppgave', closeEditModal: 'Lukk redigeringsvindu', deleteConfirmBtn: 'Slett', newBtn: 'Ny', addSectionTitle: 'Legg til kategori', sectionNamePlaceholder: 'Kategorinavn...', createBtn: 'OPPRETT', manageSectionTitle: 'Kategorivalg', manageSectionMsg: 'Vil du redigere eller slette denne kategorien?', editSectionBtn: 'Rediger', deleteSectionBtn: 'Slett', saveSectionTitle: 'Lagre', cancelEditTitle: 'Avbryt' },
  Thai: { closeSidebar: 'ปิดแถบด้านข้าง', hideSidebar: 'ซ่อนแถบด้านข้าง', showSidebar: 'แสดงแถบด้านข้าง', toggleSidebar: 'สลับแถบด้านข้าง', markComplete: 'ทำเครื่องหมายว่าเสร็จสิ้น', markIncomplete: 'ทำเครื่องหมายว่ายังไม่เสร็จ', editTaskTitle: 'แก้ไขงาน', editTaskBtn: 'แก้ไขงาน', deleteTaskBtn: 'ลบงาน', closeEditModal: 'ปิดหน้าต่างแก้ไข', deleteConfirmBtn: 'ลบ', newBtn: 'ใหม่', addSectionTitle: 'เพิ่มหมวดหมู่', sectionNamePlaceholder: 'ชื่อหมวดหมู่...', createBtn: 'สร้าง', manageSectionTitle: 'ตัวเลือกหมวดหมู่', manageSectionMsg: 'คุณต้องการแก้ไขหรือลบหมวดหมู่นี้หรือไม่?', editSectionBtn: 'แก้ไข', deleteSectionBtn: 'ลบ', saveSectionTitle: 'บันทึก', cancelEditTitle: 'ยกเลิก' },
  Portuguese: { closeSidebar: 'Fechar barra lateral', hideSidebar: 'Ocultar barra lateral', showSidebar: 'Mostrar barra lateral', toggleSidebar: 'Alternar barra lateral', markComplete: 'Marcar como concluída', markIncomplete: 'Marcar como incompleta', editTaskTitle: 'Editar Tarefa', editTaskBtn: 'Editar tarefa', deleteTaskBtn: 'Eliminar tarefa', closeEditModal: 'Fechar janela de edição', deleteConfirmBtn: 'Eliminar', newBtn: 'Nova', addSectionTitle: 'Adicionar categoria', sectionNamePlaceholder: 'Nome da categoria...', createBtn: 'CRIAR', manageSectionTitle: 'Opções da categoria', manageSectionMsg: 'Pretende editar ou eliminar esta categoria?', editSectionBtn: 'Editar', deleteSectionBtn: 'Eliminar', saveSectionTitle: 'Guardar', cancelEditTitle: 'Cancelar' },
  Vietnamese: { closeSidebar: 'Đóng thanh bên', hideSidebar: 'Ẩn thanh bên', showSidebar: 'Hiện thanh bên', toggleSidebar: 'Bật/tắt thanh bên', markComplete: 'Đánh dấu hoàn thành', markIncomplete: 'Đánh dấu chưa hoàn thành', editTaskTitle: 'Chỉnh sửa công việc', editTaskBtn: 'Chỉnh sửa công việc', deleteTaskBtn: 'Xóa công việc', closeEditModal: 'Đóng hộp thoại sửa', deleteConfirmBtn: 'Xóa', newBtn: 'Mới', addSectionTitle: 'Thêm danh mục', sectionNamePlaceholder: 'Tên danh mục...', createBtn: 'TẠO', manageSectionTitle: 'Tùy chọn danh mục', manageSectionMsg: 'Bạn muốn sửa hay xóa danh mục này?', editSectionBtn: 'Sửa', deleteSectionBtn: 'Xóa', saveSectionTitle: 'Lưu', cancelEditTitle: 'Hủy' },
  Polish: { closeSidebar: 'Zamknij panel boczny', hideSidebar: 'Ukryj panel boczny', showSidebar: 'Pokaż panel boczny', toggleSidebar: 'Przełącz panel boczny', markComplete: 'Oznacz jako ukończone', markIncomplete: 'Oznacz jako nieukończone', editTaskTitle: 'Edytuj zadanie', editTaskBtn: 'Edytuj zadanie', deleteTaskBtn: 'Usuń zadanie', closeEditModal: 'Zamknij okno edycji', deleteConfirmBtn: 'Usuń', newBtn: 'Nowa', addSectionTitle: 'Dodaj kategorię', sectionNamePlaceholder: 'Nazwa kategorii...', createBtn: 'UTWÓRZ', manageSectionTitle: 'Opcje kategorii', manageSectionMsg: 'Czy chcesz edytować lub usunąć tę kategorię?', editSectionBtn: 'Edytuj', deleteSectionBtn: 'Usuń', saveSectionTitle: 'Zapisz', cancelEditTitle: 'Anuluj' },
  Danish: { closeSidebar: 'Luk sidebjælke', hideSidebar: 'Skjul sidebjælke', showSidebar: 'Vis sidebjælke', toggleSidebar: 'Skift sidebjælke', markComplete: 'Marker som fuldført', markIncomplete: 'Marker som ufuldført', editTaskTitle: 'Rediger opgave', editTaskBtn: 'Rediger opgave', deleteTaskBtn: 'Slet opgave', closeEditModal: 'Luk redigeringsvindue', deleteConfirmBtn: 'Slet', newBtn: 'Ny', addSectionTitle: 'Tilføj kategori', sectionNamePlaceholder: 'Kategorinavn...', createBtn: 'OPRET', manageSectionTitle: 'Kategoriindstillinger', manageSectionMsg: 'Vil du redigere eller slette denne kategori?', editSectionBtn: 'Rediger', deleteSectionBtn: 'Slet', saveSectionTitle: 'Gem', cancelEditTitle: 'Annuller' },
  Turkish: { closeSidebar: 'Kenar çubuğunu kapat', hideSidebar: 'Kenar çubuğunu gizle', showSidebar: 'Kenar çubuğunu göster', toggleSidebar: 'Kenar çubuğunu aç/kapat', markComplete: 'Tamamlandı olarak işaretle', markIncomplete: 'Tamamlanmadı olarak işaretle', editTaskTitle: 'Görevi Düzenle', editTaskBtn: 'Görevi düzenle', deleteTaskBtn: 'Görevi sil', closeEditModal: 'Düzenleme penceresini kapat', deleteConfirmBtn: 'Sil', newBtn: 'Yeni', addSectionTitle: 'Kategori Ekle', sectionNamePlaceholder: 'Kategori adı...', createBtn: 'OLUŞTUR', manageSectionTitle: 'Kategori Seçenekleri', manageSectionMsg: 'Bu kategoriyi düzenlemek veya silmek ister misiniz?', editSectionBtn: 'Düzenle', deleteSectionBtn: 'Sil', saveSectionTitle: 'Kaydet', cancelEditTitle: 'İptal' },
  Greek: { closeSidebar: 'Κλείσιμο πλευρικής μπάρας', hideSidebar: 'Απόκρυψη πλευρικής μπάρας', showSidebar: 'Εμφάνιση πλευρικής μπάρας', toggleSidebar: 'Εναλλαγή πλευρικής μπάρας', markComplete: 'Σήμανση ως ολοκληρωμένη', markIncomplete: 'Σήμανση ως ημιτελής', editTaskTitle: 'Επεξεργασία Εργασίας', editTaskBtn: 'Επεξεργασία εργασίας', deleteTaskBtn: 'Διαγραφή εργασίας', closeEditModal: 'Κλείσιμο παραθύρου επεξεργασίας', deleteConfirmBtn: 'Διαγραφή', newBtn: 'Νέα', addSectionTitle: 'Προσθήκη κατηγορίας', sectionNamePlaceholder: 'Όνομα κατηγορίας...', createBtn: 'ΔΗΜΙΟΥΡΓΙΑ', manageSectionTitle: 'Επιλογές κατηγορίας', manageSectionMsg: 'Θέλετε να επεξεργαστείτε ή να διαγράψετε αυτήν την κατηγορία;', editSectionBtn: 'Επεξεργασία', deleteSectionBtn: 'Διαγραφή', saveSectionTitle: 'Αποθήκευση', cancelEditTitle: 'Ακύρωση' },
  Belgum: { closeSidebar: 'Zijbalk sluiten', hideSidebar: 'Zijbalk verbergen', showSidebar: 'Zijbalk tonen', toggleSidebar: 'Zijbalk wisselen', markComplete: 'Markeren als voltooid', markIncomplete: 'Markeren als niet voltooid', editTaskTitle: 'Taak bewerken', editTaskBtn: 'Taak bewerken', deleteTaskBtn: 'Taak verwijderen', closeEditModal: 'Bewerkvenster sluiten', deleteConfirmBtn: 'Verwijderen', newBtn: 'Nieuw', addSectionTitle: 'Categorie toevoegen', sectionNamePlaceholder: 'Categorienaam...', createBtn: 'MAKEN', manageSectionTitle: 'Categorie-opties', manageSectionMsg: 'Wilt u deze categorie bewerken of verwijderen?', editSectionBtn: 'Bewerken', deleteSectionBtn: 'Verwijderen', saveSectionTitle: 'Opslaan', cancelEditTitle: 'Annuleren' },
};

const getProjectName = (id: string, lang: string, customSections?: TodoSection[]) => {
  const dictionary = TODO_T[lang] || TODO_T['English'];
  switch (id) {
    case 'Inbox': return dictionary.inbox;
    case 'Today': return dictionary.today;
    case 'Personal': return dictionary.personal;
    case 'Shopping': return dictionary.shopping;
    case 'Work': return dictionary.work;
    case 'Meetings': return dictionary.meetings;
    case 'Events': return dictionary.events;
    default: {
      const custom = customSections?.find((s) => s.id === id);
      return custom ? custom.name : id;
    }
  }
};

const DRAG_REORDER_LABELS: Record<string, string> = {
  English: 'Drag to reorder',
  Chinese: '拖动调整位置',
  'Chinese Traditional': '拖曳調整位置',
  Spanish: 'Arrastra para reordenar',
  French: 'Glisser pour réorganiser',
  German: 'Zum Sortieren ziehen',
  Japanese: 'ドラッグして並べ替え',
  Korean: '드래그하여 순서 변경',
  Italian: 'Trascina per riordinare',
  Russian: 'Перетащите для изменения порядка',
  Luxembourgish: 'Zéien fir nei ze sortéieren',
  Dutch: 'Sleep om te herschikken',
  Swedish: 'Dra för att ändra ordning',
  Finnish: 'Vedä järjestääksesi uudelleen',
  Hindi: 'क्रम बदलने के लिए खींचें',
  Norwegian: 'Dra for å endre rekkefølge',
  Thai: 'ลากเพื่อจัดเรียงใหม่',
  Portuguese: 'Arraste para reordenar',
  Vietnamese: 'Kéo để sắp xếp lại',
  Polish: 'Przeciągnij, aby zmienić kolejność',
  Danish: 'Træk for at ændre rækkefølge',
  Turkish: 'Sıralamak için sürükleyin',
  Greek: 'Σύρετε για αναδιάταξη',
  Belgum: 'Sleep om te herschikken',
};

export default function TodoListTab({ language = 'English' }: TodoListProps) {
  const todoExtra = TODO_EXTRA_T[language] || TODO_EXTRA_T['English'];
  const dragReorderLabel = DRAG_REORDER_LABELS[language] || DRAG_REORDER_LABELS['English'];
  const [tasks, setTasks] = useState<Task[]>(() => {
    const cached = getWorkspaceCachedValue<Task[]>('GeekTabs-tasks');
    return Array.isArray(cached) ? cached : [];
  });
  const [sections, setSections] = useState<TodoSection[]>(() => {
    const cachedTasks = getWorkspaceCachedValue<Task[]>('GeekTabs-tasks');
    const cachedSections = getWorkspaceCachedValue<TodoSection[]>('GeekTabs-todo-sections');
    return normalizeTodoSections(cachedSections, Array.isArray(cachedTasks) ? cachedTasks : []);
  });
  const [currentProject, setCurrentProject] = useState<string>(() => {
    const cachedActive = getWorkspaceCachedValue<string>('GeekTabs-todo-active-section');
    return typeof cachedActive === 'string' && cachedActive ? cachedActive : 'Today';
  });

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [showDescInput, setShowDescInput] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<1 | 2 | 3 | 4>(4);

  // Custom section creator / editor / menu state
  const [isCreatingSection, setIsCreatingSection] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingSectionName, setEditingSectionName] = useState('');
  const [sectionMenuTarget, setSectionMenuTarget] = useState<TodoSection | null>(null);

  const tasksRef = useRef(tasks);
  const sectionsRef = useRef(sections);
  const currentProjectRef = useRef(currentProject);
  const userMutatedRef = useRef(false);
  const isHydratedRef = useRef(false);

  tasksRef.current = tasks;
  sectionsRef.current = sections;
  currentProjectRef.current = currentProject;

  const persistTasksNow = useCallback((nextTasks: Task[]) => {
    tasksRef.current = nextTasks;
    void saveWorkspaceBatch({
      'GeekTabs-tasks': nextTasks,
      'GeekTabs-todo-seeded': true,
    });
  }, []);

  const persistSectionsNow = useCallback((nextSections: TodoSection[]) => {
    sectionsRef.current = nextSections;
    void saveWorkspaceValue('GeekTabs-todo-sections', nextSections);
  }, []);

  const selectProject = useCallback((projectId: string) => {
    currentProjectRef.current = projectId;
    setCurrentProject(projectId);
    void saveWorkspaceValue('GeekTabs-todo-active-section', projectId);
  }, []);

  // Reconcile & hydrate from multi-layer durable storage (localStorage, IndexedDB, OPFS, CacheStorage)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const snapshot = await hydrateWorkspaceStorage();
      if (cancelled) return;

      const storedTasksRaw = snapshot['GeekTabs-tasks']?.value;
      const storedSectionsRaw = snapshot['GeekTabs-todo-sections']?.value as TodoSection[] | undefined;
      const storedActiveRaw = snapshot['GeekTabs-todo-active-section']?.value;
      const wasSeeded = snapshot['GeekTabs-todo-seeded']?.value === true;

      let resolvedTasks: Task[] | null = Array.isArray(storedTasksRaw) ? (storedTasksRaw as Task[]) : null;

      if (resolvedTasks && resolvedTasks.some((t) => t.id && t.id.startsWith('init-'))) {
        resolvedTasks = resolvedTasks.filter((t) => !t.id || !t.id.startsWith('init-'));
      }

      if (!userMutatedRef.current) {
        if (resolvedTasks === null) {
          resolvedTasks = wasSeeded ? [] : INITIAL_TASKS;
        }
        const normalizedSections = normalizeTodoSections(storedSectionsRaw, resolvedTasks);

        tasksRef.current = resolvedTasks;
        sectionsRef.current = normalizedSections;
        setTasks(resolvedTasks);
        setSections(normalizedSections);

        if (
          typeof storedActiveRaw === 'string' &&
          normalizedSections.some((s) => s.id === storedActiveRaw)
        ) {
          currentProjectRef.current = storedActiveRaw;
          setCurrentProject(storedActiveRaw);
        }

        await saveWorkspaceBatch({
          'GeekTabs-tasks': resolvedTasks,
          'GeekTabs-todo-sections': normalizedSections,
          'GeekTabs-todo-seeded': true,
        });
      }

      isHydratedRef.current = true;
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleCloudSync = () => {
      const storedTasksRaw = getWorkspaceCachedValue<Task[]>('GeekTabs-tasks');
      const storedSectionsRaw = getWorkspaceCachedValue<TodoSection[]>('GeekTabs-todo-sections');
      const storedActiveRaw = getWorkspaceCachedValue<string>('GeekTabs-todo-active-section');
      const wasSeeded = getWorkspaceCachedValue<boolean>('GeekTabs-todo-seeded') === true;

      let resolvedTasks: Task[] | null = Array.isArray(storedTasksRaw) ? storedTasksRaw : null;
      if (resolvedTasks === null) {
        resolvedTasks = wasSeeded ? [] : INITIAL_TASKS;
      }
      const normalizedSections = normalizeTodoSections(storedSectionsRaw, resolvedTasks);
      tasksRef.current = resolvedTasks;
      sectionsRef.current = normalizedSections;
      setTasks(resolvedTasks);
      setSections(normalizedSections);

      if (typeof storedActiveRaw === 'string' && normalizedSections.some((s) => s.id === storedActiveRaw)) {
        currentProjectRef.current = storedActiveRaw;
        setCurrentProject(storedActiveRaw);
      }
      isHydratedRef.current = true;
    };

    window.addEventListener(GEEKTABS_STORAGE_SYNC_EVENT, handleCloudSync);
    return () => window.removeEventListener(GEEKTABS_STORAGE_SYNC_EVENT, handleCloudSync);
  }, []);

  // Ensure an active flush runs before the page unloads or becomes hidden
  useEffect(() => {
    const flushNow = () => {
      if (!isHydratedRef.current && !userMutatedRef.current) return;
      void saveWorkspaceBatch({
        'GeekTabs-tasks': tasksRef.current,
        'GeekTabs-todo-sections': sectionsRef.current,
        'GeekTabs-todo-active-section': currentProjectRef.current,
        'GeekTabs-todo-seeded': true,
      });
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('pagehide', flushNow);
    window.addEventListener('beforeunload', flushNow);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      window.removeEventListener('beforeunload', flushNow);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const [confirmDeleteTask, setConfirmDeleteTask] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editDescValue, setEditDescValue] = useState('');
  const [editPriority, setEditPriority] = useState<1 | 2 | 3 | 4>(4);
  const editInputRef = useRef<HTMLInputElement>(null);

  const activeSectionExists = sections.some((s) => s.id === currentProject);
  const effectiveProject = activeSectionExists ? currentProject : (sections[0]?.id || 'Today');

  // Filter tasks based on current category/project
  const filteredTasks = tasks.map(task => ({
    ...task,
    project: (task.project === 'Inbox' ? 'Work' : task.project) || 'Work',
    priority: task.priority || 4
  })).filter(t => t.project === effectiveProject);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    userMutatedRef.current = true;
    const task: Task = {
      id: Date.now().toString(),
      text: newTaskText.trim(),
      description: newTaskDesc.trim() || undefined,
      completed: false,
      project: effectiveProject,
      priority: newTaskPriority,
    };
    const next = [...tasksRef.current, task];
    setTasks(next);
    persistTasksNow(next);
    setNewTaskText('');
    setNewTaskDesc('');
    setShowDescInput(false);
    setNewTaskPriority(4);
    setIsAdding(false);
  };

  const toggleTask = (id: string) => {
    userMutatedRef.current = true;
    const next = tasksRef.current.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(next);
    persistTasksNow(next);
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditValue(task.text);
    setEditDescValue(task.description || '');
    setEditPriority(task.priority || 4);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId && editValue.trim() !== '') {
      userMutatedRef.current = true;
      const next = tasksRef.current.map(t =>
        t.id === editingId
          ? {
              ...t,
              text: editValue.trim(),
              description: editDescValue.trim() || undefined,
              priority: editPriority,
            }
          : t
      );
      setTasks(next);
      persistTasksNow(next);
    }
    setEditingId(null);
  };

  const deleteTask = (id: string) => {
    userMutatedRef.current = true;
    const next = tasksRef.current.filter(t => t.id !== id);
    setTasks(next);
    persistTasksNow(next);
    setConfirmDeleteTask(null);
  };

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [taskDropTarget, setTaskDropTarget] = useState<{ id: string; placement: 'before' | 'after' } | null>(null);
  const draggedTaskIdRef = useRef<string | null>(null);
  const taskDropTargetRef = useRef<{ id: string; placement: 'before' | 'after' } | null>(null);

  const clearTaskDrag = useCallback(() => {
    draggedTaskIdRef.current = null;
    taskDropTargetRef.current = null;
    setDraggedTaskId(null);
    setTaskDropTarget(null);
  }, []);

  const reorderTask = useCallback((sourceId: string, targetId: string, placement: 'before' | 'after') => {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const current = tasksRef.current;
    const fromIdx = current.findIndex((t) => t.id === sourceId);
    if (fromIdx === -1) return;
    const next = [...current];
    const [moved] = next.splice(fromIdx, 1);
    let insertIdx = next.findIndex((t) => t.id === targetId);
    if (insertIdx === -1) return;
    if (placement === 'after') insertIdx += 1;
    next.splice(insertIdx, 0, moved);
    userMutatedRef.current = true;
    setTasks(next);
    persistTasksNow(next);
  }, [persistTasksNow]);

  const handleTaskTouchStart = (e: React.TouchEvent, taskId: string) => {
    e.stopPropagation();
    draggedTaskIdRef.current = taskId;
    taskDropTargetRef.current = null;
    setDraggedTaskId(taskId);
    setTaskDropTarget(null);
  };

  const handleTaskTouchMove = (e: React.TouchEvent) => {
    const sourceId = draggedTaskIdRef.current;
    if (!sourceId) return;
    const touch = e.touches[0];
    if (!touch) return;
    const el = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('[data-task-id]') as HTMLElement | null;
    const targetId = el?.getAttribute('data-task-id');
    if (!targetId || targetId === sourceId || !el) {
      if (taskDropTargetRef.current !== null) {
        taskDropTargetRef.current = null;
        setTaskDropTarget(null);
      }
      return;
    }
    const rect = el.getBoundingClientRect();
    const placement: 'before' | 'after' = touch.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
    if (
      taskDropTargetRef.current?.id !== targetId ||
      taskDropTargetRef.current?.placement !== placement
    ) {
      const nextTarget = { id: targetId, placement };
      taskDropTargetRef.current = nextTarget;
      setTaskDropTarget(nextTarget);
    }
  };

  const handleTaskTouchEnd = () => {
    const sourceId = draggedTaskIdRef.current;
    const target = taskDropTargetRef.current;
    if (sourceId && target && sourceId !== target.id) {
      reorderTask(sourceId, target.id, target.placement);
    }
    clearTaskDrag();
  };

  const handleCreateSection = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSectionName.trim();
    if (!trimmed) return;
    const existing = sectionsRef.current.find(
      (s) => s.name.trim().toLowerCase() === trimmed.toLowerCase() || s.id.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      selectProject(existing.id);
      setNewSectionName('');
      setIsCreatingSection(false);
      return;
    }
    userMutatedRef.current = true;
    const newSec: TodoSection = {
      id: 'todo-sec-' + Date.now().toString(),
      name: trimmed,
      color: SECTION_PALETTE[sectionsRef.current.length % SECTION_PALETTE.length],
    };
    const nextSections = [...sectionsRef.current, newSec];
    setSections(nextSections);
    persistSectionsNow(nextSections);
    selectProject(newSec.id);
    setNewSectionName('');
    setIsCreatingSection(false);
  };

  const handleSaveEditSection = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (DEFAULT_PROJECT_IDS.has(id)) {
      setEditingSectionId(null);
      return;
    }
    const trimmed = editingSectionName.trim();
    if (!trimmed) return;
    userMutatedRef.current = true;
    const nextSections = sectionsRef.current.map((s) => (s.id === id ? { ...s, name: trimmed } : s));
    setSections(nextSections);
    persistSectionsNow(nextSections);
    setEditingSectionId(null);
    setEditingSectionName('');
  };

  const handleDeleteSection = (id: string) => {
    if (DEFAULT_PROJECT_IDS.has(id)) return;
    userMutatedRef.current = true;
    const nextSections = sectionsRef.current.filter((s) => s.id !== id);
    const nextTasks = tasksRef.current.filter((t) => ((t.project === 'Inbox' ? 'Work' : t.project) || 'Work') !== id);
    setSections(nextSections);
    setTasks(nextTasks);
    void saveWorkspaceBatch({
      'GeekTabs-todo-sections': nextSections,
      'GeekTabs-tasks': nextTasks,
      'GeekTabs-todo-seeded': true,
    });
    if (currentProjectRef.current === id) {
      selectProject('Today');
    }
  };

  const count = filteredTasks.length;
  const dict = TODO_T[language] || TODO_T['English'];
  let remainingText = '';
  if (language === 'Japanese') {
    remainingText = `${dict.remaining} ${count} ${count === 1 ? dict.taskSingular : dict.taskPlural}`;
  } else if (language === 'Chinese' || language === 'Chinese Traditional') {
    remainingText = `${count} ${dict.taskPlural}${dict.remaining}`;
  } else if (language === 'Korean') {
    remainingText = `${count}${dict.taskSingular} ${dict.remaining}`;
  } else {
    remainingText = `${count} ${count === 1 ? dict.taskSingular : dict.taskPlural} ${dict.remaining}`;
  }

  return (
    <>
    <div className="todolist-tab-container w-full h-full flex flex-row overflow-hidden relative z-10 bg-white/85 dark:bg-[#0c1017]/85 text-slate-800 dark:text-slate-100">
      
      {/* Mobile Drawer Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed top-14 inset-x-0 bottom-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* LEFT SIDEBAR (Gemini Chat Style with Hide/Show) */}
      <aside
        className={`fixed top-14 bottom-0 left-0 md:inset-y-0 z-50 md:relative transition-[transform,width] duration-300 ease-in-out shrink-0 md:h-full flex flex-col border-black/10 dark:border-white/10 bg-white/95 dark:bg-[#0e131d]/95 md:bg-black/[0.02] md:dark:bg-black/30 backdrop-blur-2xl ${
          mobileSidebarOpen 
            ? 'w-72 sm:w-80 translate-x-0 shadow-2xl border-r' 
            : sidebarOpen 
              ? 'w-72 sm:w-80 -translate-x-full md:translate-x-0 md:w-64 lg:w-80 border-r opacity-100' 
              : 'w-0 -translate-x-full md:translate-x-0 md:w-0 border-r-0 opacity-0 overflow-hidden pointer-events-none'
        }`}
      >
        {/* Top of Sidebar: Action Button */}
        <div className="p-5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setIsAdding(true);
              if (typeof window !== 'undefined' && window.innerWidth < 768) setMobileSidebarOpen(false);
            }}
            style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
            className="todolist-action-btn w-full min-h-[44px] lg:min-h-0 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl bg-[#5438dc] hover:bg-[#472fc2] !text-white text-white font-black text-xs uppercase tracking-wider shadow-md shadow-[#5438dc]/30 transition-colors cursor-pointer active:scale-98 select-none"
          >
            <Plus size={15} strokeWidth={3} className="!text-white text-white" style={{ stroke: '#ffffff' }} />
            <span className="!text-white text-white font-black tracking-wider" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>{dict.addTask}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
            title={todoExtra.closeSidebar}
            aria-label={todoExtra.closeSidebar}
          >
            <X size={18} />
          </button>
        </div>

        {/* Sidebar Navigation Items */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5 scrollbar-thin">
          <div className="px-3 pt-2 pb-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-white/70">
              {dict.sidebarHeader}
            </span>
            <button
              type="button"
              onClick={() => setIsCreatingSection((prev) => !prev)}
              className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-[#5438dc]/10 text-slate-600 dark:text-white/70 hover:text-[#5438dc] border border-black/5 dark:border-white/10 cursor-pointer text-[10px] font-bold flex items-center gap-1 transition-all"
              title={todoExtra.addSectionTitle}
            >
              <Plus size={10} strokeWidth={2.5} />
              <span>{todoExtra.newBtn}</span>
            </button>
          </div>

          <AnimatePresence>
            {isCreatingSection && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                onSubmit={handleCreateSection}
                className="overflow-hidden flex flex-col gap-2 px-1 pb-2"
              >
                <input
                  autoFocus
                  type="text"
                  value={newSectionName}
                  onChange={(e) => setNewSectionName(e.target.value)}
                  placeholder={todoExtra.sectionNamePlaceholder}
                  className="w-full bg-white dark:bg-black/30 border border-black/10 dark:border-white/15 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#5438dc]/30 focus:border-[#5438dc] text-slate-900 dark:text-white"
                />
                <div className="flex gap-1.5 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsCreatingSection(false)}
                    className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 text-slate-700 dark:text-white cursor-pointer"
                  >
                    {dict.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={!newSectionName.trim()}
                    style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                    className="px-3 py-1 bg-[#5438dc] hover:bg-[#472fc2] !text-white text-white rounded-xl text-[10px] font-black uppercase tracking-wider disabled:opacity-45 cursor-pointer"
                  >
                    {todoExtra.createBtn}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {sections.map((proj) => {
            const isDefault = DEFAULT_PROJECT_IDS.has(proj.id);
            const isEditing = !isDefault && editingSectionId === proj.id;
            const countVal = tasks.filter(t => ((t.project === 'Inbox' ? 'Work' : t.project) || 'Work') === proj.id && !t.completed).length;
            const active = effectiveProject === proj.id;

            if (isEditing) {
              return (
                <form
                  key={proj.id}
                  onSubmit={(e) => handleSaveEditSection(proj.id, e)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-black/5 dark:bg-white/10 border border-[#5438dc]/40"
                >
                  <span className="shrink-0">{getProjectIcon(proj.id, proj.color)}</span>
                  <input
                    autoFocus
                    type="text"
                    value={editingSectionName}
                    onChange={(e) => setEditingSectionName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        setEditingSectionId(null);
                        setEditingSectionName('');
                      }
                    }}
                    className="flex-1 min-w-0 bg-white dark:bg-black/30 border border-black/10 dark:border-white/15 rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#5438dc]/30 text-slate-900 dark:text-white"
                    placeholder={todoExtra.sectionNamePlaceholder}
                  />
                  <button
                    type="submit"
                    disabled={!editingSectionName.trim()}
                    className="p-1 rounded-lg bg-[#5438dc] text-white hover:bg-[#472fc2] disabled:opacity-45 cursor-pointer shrink-0"
                    title={todoExtra.saveSectionTitle}
                  >
                    <Check size={12} style={{ stroke: '#ffffff', color: '#ffffff' }} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSectionId(null);
                      setEditingSectionName('');
                    }}
                    className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-slate-500 cursor-pointer shrink-0"
                    title={todoExtra.cancelEditTitle}
                  >
                    <X size={12} />
                  </button>
                </form>
              );
            }

            const label = getProjectName(proj.id, language, sections);
            return (
              <div
                key={proj.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  selectProject(proj.id);
                  setMobileSidebarOpen(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectProject(proj.id);
                    setMobileSidebarOpen(false);
                  }
                }}
                className={`group w-full flex items-center justify-between px-3.5 py-3 lg:py-2.5 rounded-2xl font-bold text-xs transition-colors cursor-pointer select-none ${
                  active
                    ? 'bg-[#5438dc]/15 text-[#5438dc] dark:text-indigo-400 border border-[#5438dc]/30 shadow-xs'
                    : 'text-slate-700 dark:text-white/70 hover:bg-black/5 dark:hover:bg-white/5 hover:text-[#5438dc] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <span className="shrink-0">{getProjectIcon(proj.id, proj.color)}</span>
                  <span className="truncate">{label}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {countVal > 0 && (
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-black shrink-0 ${
                        active
                          ? 'bg-[#5438dc] text-white shadow-xs'
                          : 'bg-black/5 dark:bg-white/10 text-slate-600 dark:text-white/60'
                      }`}
                    >
                      {countVal}
                    </span>
                  )}
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSectionMenuTarget(proj);
                      }}
                      className="p-0.5 rounded hover:bg-black/10 dark:hover:bg-white/15 opacity-70 hover:opacity-100 cursor-pointer transition-opacity shrink-0"
                      title={todoExtra.manageSectionTitle}
                      aria-label={`${todoExtra.manageSectionTitle}: ${label}`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sidebar Footer */}
        <div className="p-6 text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider select-none">
          <span className="text-[11px] uppercase tracking-wider font-black">
            {language === 'Korean' 
              ? `${tasks.filter(t => !t.completed).length}${dict.pending}` 
              : `${tasks.filter(t => !t.completed).length} ${dict.pending}`}
          </span>
        </div>
      </aside>

      {/* RIGHT CONTENT WORKSPACE - Always Pure Solid White */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0 bg-white text-slate-900">
        
        {/* Workspace Top Header Bar */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-black/10 flex items-center justify-between shrink-0 bg-white">
          {/* Left: Sidebar Toggle Button (Hide / Show) */}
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
              title={sidebarOpen ? todoExtra.hideSidebar : todoExtra.showSidebar}
              aria-label={todoExtra.toggleSidebar}
            >
              {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeft size={20} />}
            </button>
          </div>

          {/* Centered category title */}
          <div className="flex items-center justify-center">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              {getProjectName(effectiveProject, language, sections)}
            </h2>
          </div>

          {/* Right side spacer to balance center alignment */}
          <div className="w-10 pointer-events-none" />
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 lg:px-16 py-6 sm:py-8 space-y-4 bg-white">
          <div className="max-w-4xl mx-auto space-y-4">

            {/* Inline Add Task Form */}
            <AnimatePresence>
              {isAdding && (
                <motion.form
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  onSubmit={addTask}
                  className="border border-[#4f46e5]/30 bg-white rounded-2xl p-5 flex flex-col gap-3.5 shadow-md shadow-[#4f46e5]/10 mb-6"
                >
                  <div className="w-full">
                    <input
                      autoFocus
                      type="text"
                      value={newTaskText}
                      onChange={(e) => setNewTaskText(e.target.value)}
                      placeholder={dict.addPlaceholder}
                      className="w-full px-4 py-3 bg-slate-50 border border-black/10 rounded-xl font-bold text-slate-900 text-base placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-all"
                    />
                  </div>

                  {showDescInput ? (
                    <div className="w-full">
                      <textarea
                        rows={3}
                        value={newTaskDesc}
                        onChange={(e) => setNewTaskDesc(e.target.value)}
                        placeholder={dict.descriptionPlaceholder}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-black/10 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4f46e5]/30 focus:border-[#4f46e5] transition-all resize-y leading-relaxed"
                        onKeyDown={(e) => {
                          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                            addTask(e);
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <div className="flex justify-start">
                      <button
                        type="button"
                        onClick={() => setShowDescInput(true)}
                        className="text-xs font-semibold text-[#5438dc] hover:text-[#472fc2] hover:underline flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Plus size={12} />
                        <span>{dict.addDescOptional.replace(/^\+\s*/, '')}</span>
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-black/5">
                    {/* Priority Selector */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#4f46e5] mr-1 shrink-0">
                        {dict.priority}
                      </span>
                      {([1, 2, 3, 4] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setNewTaskPriority(p)}
                          className={`px-2.5 py-1.5 lg:py-1 min-h-[38px] lg:min-h-0 rounded-lg text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                            newTaskPriority === p
                              ? `${PRIORITY_COLORS[p].bg} ${PRIORITY_COLORS[p].border} ${PRIORITY_COLORS[p].text} shadow-xs`
                              : 'border-black/10 text-slate-600 hover:bg-black/5'
                          }`}
                        >
                          <Flag size={11} className="fill-current text-current" />
                          <span>P{p}</span>
                        </button>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAdding(false);
                          setShowDescInput(false);
                          setNewTaskText('');
                          setNewTaskDesc('');
                          setNewTaskPriority(4);
                        }}
                        style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                        className="todolist-cancel-btn px-4 py-2 font-black tracking-wider text-xs uppercase bg-slate-500 hover:bg-slate-600 !text-white text-white transition-all rounded-2xl cursor-pointer"
                      >
                        <span className="!text-white text-white font-black" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>{dict.cancel}</span>
                      </button>
                      <button
                        type="submit"
                        disabled={!newTaskText.trim()}
                        style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                        className="todolist-action-btn px-6 py-2.5 font-black tracking-wider text-xs uppercase bg-[#4f46e5] hover:bg-[#4338ca] !text-white text-white transition-all disabled:opacity-40 rounded-2xl shadow-md shadow-[#4f46e5]/35 cursor-pointer active:scale-98 select-none"
                      >
                        <span className="!text-white text-white font-black" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>{dict.addTask}</span>
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Task Items List */}
            <div className="space-y-3.5" onDragOver={(e) => e.preventDefault()}>
              <AnimatePresence mode="popLayout">
                {filteredTasks.map((task) => {
                  const pColor = PRIORITY_COLORS[task.priority || 4];
                  const isDragging = draggedTaskId === task.id;
                  const isDropBefore = taskDropTarget?.id === task.id && taskDropTarget.placement === 'before';
                  const isDropAfter = taskDropTarget?.id === task.id && taskDropTarget.placement === 'after';

                  return (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                    >
                      <div
                        data-task-id={task.id}
                        draggable
                        onDragStart={(e) => {
                          draggedTaskIdRef.current = task.id;
                          setDraggedTaskId(task.id);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', task.id);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          const sourceId = draggedTaskIdRef.current;
                          if (!sourceId || sourceId === task.id) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          const placement: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                          if (
                            taskDropTargetRef.current?.id !== task.id ||
                            taskDropTargetRef.current?.placement !== placement
                          ) {
                            const nextTarget = { id: task.id, placement };
                            taskDropTargetRef.current = nextTarget;
                            setTaskDropTarget(nextTarget);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const sourceId = draggedTaskIdRef.current || e.dataTransfer.getData('text/plain');
                          const rect = e.currentTarget.getBoundingClientRect();
                          const placement: 'before' | 'after' = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                          if (sourceId && sourceId !== task.id) {
                            reorderTask(sourceId, task.id, placement);
                          }
                          clearTaskDrag();
                        }}
                        onDragEnd={clearTaskDrag}
                        className={`relative group py-3.5 px-4 sm:py-4 sm:px-6 flex items-start justify-between gap-3 bg-white border rounded-2xl transition-all shadow-xs select-none ${
                          isDragging
                            ? 'opacity-45 scale-[0.99] border-[#5438dc]/45'
                            : isDropBefore || isDropAfter
                              ? 'border-[#5438dc]/50 ring-2 ring-[#5438dc]/15'
                              : 'border-black/10 hover:border-[#5438dc]/30'
                        }`}
                      >
                        {isDropBefore && (
                          <div className="pointer-events-none absolute -top-2 left-3 right-3 h-0.5 rounded-full bg-[#5438dc] z-20" />
                        )}
                        {isDropAfter && (
                          <div className="pointer-events-none absolute -bottom-2 left-3 right-3 h-0.5 rounded-full bg-[#5438dc] z-20" />
                        )}

                        <div className="flex-1 flex gap-2.5 sm:gap-3.5 items-start min-w-0">
                          <span
                            onTouchStart={(e) => handleTaskTouchStart(e, task.id)}
                            onTouchMove={handleTaskTouchMove}
                            onTouchEnd={handleTaskTouchEnd}
                            onTouchCancel={clearTaskDrag}
                            onClick={(e) => e.stopPropagation()}
                            title={dragReorderLabel}
                            aria-label={dragReorderLabel}
                            className="mt-0.5 p-1 -ml-1.5 rounded-lg text-slate-300 hover:text-[#5438dc] hover:bg-black/5 cursor-grab active:cursor-grabbing touch-none shrink-0 transition-colors"
                          >
                            <GripVertical size={16} />
                          </span>

                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className="w-10 h-10 -m-2.5 lg:m-0 lg:mt-0.5 lg:w-5 lg:h-5 flex items-center justify-center shrink-0 cursor-pointer"
                            aria-label={task.completed ? todoExtra.markIncomplete : todoExtra.markComplete}
                          >
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all ${
                                task.completed
                                  ? 'bg-[#5438dc] border-[#5438dc] text-white'
                                  : 'border-slate-400 hover:border-[#5438dc]'
                              }`}
                            >
                              {task.completed && (
                                <Check size={11} className="text-white" strokeWidth={3} />
                              )}
                            </span>
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={`block font-semibold text-sm sm:text-base leading-snug select-text tracking-normal break-words ${
                                  task.completed
                                    ? 'line-through text-emerald-700/40 font-normal'
                                    : 'text-emerald-600'
                                }`}
                              >
                                {task.text}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold border shrink-0 mt-0.5 ${pColor.bg} ${pColor.border} ${pColor.text}`}
                                title={`${dict.priority} P${task.priority || 4}`}
                              >
                                <Flag size={11} className="fill-current text-current" />
                                <span>P{task.priority || 4}</span>
                              </span>
                            </div>
                            {task.description && (
                              <p className="text-sm sm:text-base text-slate-600 mt-1.5 select-text leading-relaxed font-normal whitespace-pre-wrap break-words">
                                {task.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Inline Controls */}
                        <div className="flex items-center gap-0.5 sm:gap-1 opacity-100 lg:opacity-60 lg:group-hover:opacity-100 transition-all shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(task)}
                            className="p-2.5 lg:p-1.5 min-w-[38px] min-h-[38px] lg:min-w-0 lg:min-h-0 flex items-center justify-center hover:bg-black/5 text-slate-500 hover:text-slate-900 rounded-lg transition-all cursor-pointer"
                            title={todoExtra.editTaskBtn}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTask(task.id)}
                            className="p-2.5 lg:p-1.5 min-w-[38px] min-h-[38px] lg:min-w-0 lg:min-h-0 flex items-center justify-center hover:bg-red-500/10 text-neutral-400 hover:text-red-500 rounded-lg transition-all cursor-pointer"
                            title={todoExtra.deleteTaskBtn}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filteredTasks.length === 0 && !isAdding && (
                <div className="text-center py-24 flex flex-col items-center justify-center select-none">
                  <div className="w-16 h-16 rounded-2xl bg-[#4f46e5]/10 flex items-center justify-center text-[#4f46e5] mb-4">
                    <ListTodo size={32} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-800">
                    {dict.noGoals} {getProjectName(effectiveProject, language, sections)}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mb-4">
                    {dict.clickToCreate}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsAdding(true)}
                    style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                    className="todolist-action-btn px-6 py-2.5 rounded-2xl bg-[#4f46e5] hover:bg-[#4338ca] !text-white text-white font-black text-xs uppercase tracking-wider transition-all shadow-md shadow-[#4f46e5]/35 cursor-pointer active:scale-98 select-none"
                  >
                    <span className="!text-white text-white font-black" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>{dict.addTask}</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </main>
      </div>

      <ConfirmModal
        isOpen={!!confirmDeleteTask}
        title={dict.deleteTitle}
        message={dict.deleteMessage}
        confirmText={todoExtra.deleteConfirmBtn}
        cancelText={dict.cancel}
        onConfirm={() => confirmDeleteTask && deleteTask(confirmDeleteTask)}
        onCancel={() => setConfirmDeleteTask(null)}
      />
    </div>

    {/* Custom Category Manage Modal */}
    <AnimatePresence>
      {sectionMenuTarget && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSectionMenuTarget(null)}
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative z-10 GeekTabs-card p-6 sm:p-8 rounded-3xl w-full max-w-sm shadow-2xl text-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/5 dark:bg-white/10 mb-3 max-w-full">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: sectionMenuTarget.color }}
              />
              <span className="text-xs font-bold word-color truncate">
                {sectionMenuTarget.name}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold word-color mb-2">
              {todoExtra.manageSectionTitle}
            </h2>
            <p className="text-xs sm:text-sm word-color opacity-70 mb-6 font-medium">
              {todoExtra.manageSectionMsg}
            </p>
            <div className="flex flex-col gap-2.5">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const target = sectionMenuTarget;
                    setSectionMenuTarget(null);
                    setEditingSectionId(target.id);
                    setEditingSectionName(target.name);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] bg-[#5438dc] text-white rounded-2xl hover:bg-[#472fc2] transition-all font-bold text-sm shadow-lg shadow-[#5438dc]/25 cursor-pointer"
                >
                  <Pencil size={15} />
                  <span>{todoExtra.editSectionBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const targetId = sectionMenuTarget.id;
                    setSectionMenuTarget(null);
                    handleDeleteSection(targetId);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] bg-red-500 text-white rounded-2xl hover:bg-red-600 transition-all font-bold text-sm shadow-lg shadow-red-500/20 cursor-pointer"
                >
                  <Trash2 size={15} />
                  <span>{todoExtra.deleteSectionBtn}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSectionMenuTarget(null)}
                className="w-full px-4 py-2.5 min-h-[42px] bg-black/5 dark:bg-white/5 word-color rounded-2xl hover:bg-black/10 dark:hover:bg-white/10 transition-all font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                {dict.cancel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>

    {/* Popup Edit Task Modal */}
    <AnimatePresence>
      {editingId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setEditingId(null)}
          />
          <motion.form
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            onSubmit={handleEditSubmit}
            className="relative z-10 bg-white border border-black/10 rounded-3xl w-full max-w-lg p-6 sm:p-7 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                {todoExtra.editTaskTitle}
              </h3>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="p-1.5 rounded-xl hover:bg-black/5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                aria-label={todoExtra.closeEditModal}
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {dict.taskName}
              </label>
              <input
                ref={editInputRef}
                autoFocus
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-black/10 rounded-xl font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#5438dc]/30 focus:border-[#5438dc] text-base sm:text-sm"
                placeholder={dict.taskName}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {dict.description}
              </label>
              <textarea
                rows={5}
                value={editDescValue}
                onChange={(e) => setEditDescValue(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-black/10 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5438dc]/30 focus:border-[#5438dc] leading-relaxed resize-y min-h-[120px]"
                placeholder={dict.addNotes || dict.descriptionPlaceholder}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {dict.priority}
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {([1, 2, 3, 4] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setEditPriority(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                      editPriority === p
                        ? `${PRIORITY_COLORS[p].bg} ${PRIORITY_COLORS[p].border} ${PRIORITY_COLORS[p].text} shadow-xs`
                        : 'border-black/10 text-slate-600 hover:bg-black/5'
                    }`}
                  >
                    <Flag size={11} className="fill-current text-current" />
                    <span>P{p}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-black/5">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                className="todolist-cancel-btn px-4 py-2 rounded-2xl text-xs uppercase tracking-wider font-bold bg-slate-500 hover:bg-slate-600 transition-all !text-white text-white cursor-pointer"
              >
                <span className="!text-white text-white font-bold" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>{dict.cancel}</span>
              </button>
              <button
                type="submit"
                disabled={!editValue.trim()}
                style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}
                className="todolist-action-btn px-5 py-2 rounded-2xl text-xs bg-[#5438dc] hover:bg-[#472fc2] !text-white text-white uppercase tracking-wider font-black transition-all shadow-md shadow-[#5438dc]/35 cursor-pointer disabled:opacity-45 select-none"
              >
                <span className="!text-white text-white font-black" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>{dict.save}</span>
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
    </>
  );
}

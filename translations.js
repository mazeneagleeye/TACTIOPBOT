const languages = [
  { name: "English", value: "en" },
  { name: "Русский (Russian)", value: "ru" },
  { name: "Français (French)", value: "fr" },
  { name: "Polski (Polish)", value: "pl" },
  { name: "한국어 (Korean)", value: "ko" },
  { name: "Deutsch (German)", value: "de" },
  { name: "Italiano (Italian)", value: "it" },
  { name: "Español (Spanish)", value: "es" },
  { name: "Português (Portugal)", value: "pt-PT" },
  { name: "Português (Brasil)", value: "pt-BR" },
  { name: "ภาษาไทย (Thai)", value: "th" },
  { name: "日本語 (Japanese)", value: "ja" },
  { name: "Türkçe (Turkish)", value: "tr" },
  { name: "简体中文 (Simplified Chinese)", value: "zh-CN" },
  { name: "繁體中文 (Traditional Chinese)", value: "zh-TW" },
  { name: "Bahasa Melayu (Malay)", value: "ms" },
  { name: "العربية (Arabic)", value: "ar" },
  { name: "Indonesian", value: "id" },
  { name: "Українська (Ukrainian)", value: "uk" }
];

const missionTranslations = {
  "Skip": {
    en: "Skip", ru: "Пропустить", fr: "Ignorer", pl: "Pomiń", ko: "건너뛰기",
    de: "Überspringen", it: "Salta", es: "Omitir", "pt-PT": "Ignorar", "pt-BR": "Pular",
    th: "ข้าม", ja: "スキップ", tr: "Atla", "zh-CN": "跳过", "zh-TW": "跳過",
    ms: "Langkau", ar: "تخطي", id: "Lewati", uk: "Пропустити"
  },
  "Breach": {
    en: "Breach", ru: "Прорыв", fr: "Brèche", pl: "Wyłom", ko: "돌파",
    de: "Durchbruch", it: "Breccia", es: "Brecha", "pt-PT": "Rutura", "pt-BR": "Invasão",
    th: "ฝ่าแนว", ja: "突破", tr: "Yarma", "zh-CN": "突破", "zh-TW": "突破",
    ms: "Serbuan", ar: "اختراق", id: "Terobosan", uk: "Прорив"
  },
  "B.S.S": {
    en: "B.S.S", ru: "Б.С.С", fr: "B.S.S", pl: "B.S.S", ko: "B.S.S",
    de: "B.S.S", it: "B.S.S", es: "B.S.S", "pt-PT": "B.S.S", "pt-BR": "B.S.S",
    th: "B.S.S", ja: "B.S.S", tr: "B.S.S", "zh-CN": "B.S.S", "zh-TW": "B.S.S",
    ms: "B.S.S", ar: "B.S.S", id: "B.S.S", uk: "B.S.S"
  },
  "Basic Mission": {
    en: "Basic Mission", ru: "Базовая миссия", fr: "Mission de base", pl: "Misja podstawowa", ko: "기본 임무",
    de: "Grundmission", it: "Missione base", es: "Misión básica", "pt-PT": "Missão básica", "pt-BR": "Missão básica",
    th: "ภารกิจพื้นฐาน", ja: "基本ミッション", tr: "Temel görev", "zh-CN": "基础任务", "zh-TW": "基礎任務",
    ms: "Misi asas", ar: "مهمة أساسية", id: "Misi Dasar", uk: "Базова місія"
  },
  "Bayonet": {
    en: "Bayonet", ru: "Штык", fr: "Baïonnette", pl: "Bagnet", ko: "총검",
    de: "Bajonett", it: "Baionetta", es: "Bayoneta", "pt-PT": "Baioneta", "pt-BR": "Baioneta",
    th: "ดาบปลายปืน", ja: "銃剣", tr: "Süngü", "zh-CN": "刺刀", "zh-TW": "刺刀",
    ms: "Bayonet", ar: "حربة", id: "Bayonet", uk: "Багнет"
  },
  "Clean Up": {
    en: "Clean Up", ru: "Зачистка", fr: "Nettoyage", pl: "Czyszczenie", ko: "정리",
    de: "Säuberung", it: "Ripulitura", es: "Limpieza", "pt-PT": "Limpeza", "pt-BR": "Limpeza",
    th: "กวาดล้าง", ja: "掃討", tr: "Temizlik", "zh-CN": "清理", "zh-TW": "清理",
    ms: "Pembersihan", ar: "تطهير", id: "Pembersihan", uk: "Зачистка"
  },
  "Common Only": {
    en: "Common Only", ru: "Только обычные", fr: "Communs uniquement", pl: "Tylko zwykli", ko: "일반만",
    de: "Nur gewöhnlich", it: "Solo comuni", es: "Solo comunes", "pt-PT": "Só comuns", "pt-BR": "Apenas comuns",
    th: "เฉพาะทั่วไป", ja: "コモンのみ", tr: "Sadece yaygın", "zh-CN": "仅普通", "zh-TW": "僅普通",
    ms: "Biasa sahaja", ar: "العادي فقط", id: "Hanya Umum", uk: "Лише звичайні"
  },
  "Cover": {
    en: "Cover", ru: "Прикрытие", fr: "Couverture", pl: "Osłona", ko: "엄호",
    de: "Deckung", it: "Copertura", es: "Cobertura", "pt-PT": "Cobertura", "pt-BR": "Cobertura",
    th: "คุ้มกัน", ja: "援護", tr: "Koruma", "zh-CN": "掩护", "zh-TW": "掩護",
    ms: "Perlindungan", ar: "تغطية", id: "Perlindungan", uk: "Прикриття"
  },
  "Hammer": {
    en: "Hammer", ru: "Молот", fr: "Marteau", pl: "Młot", ko: "해머",
    de: "Hammer", it: "Martello", es: "Martillo", "pt-PT": "Martelo", "pt-BR": "Martelo",
    th: "ค้อน", ja: "ハンマー", tr: "Çekiç", "zh-CN": "重锤", "zh-TW": "重錘",
    ms: "Tukul", ar: "مطرقة", id: "Palu", uk: "Молот"
  },
  "HILDR": {
    en: "HILDR", ru: "ХИЛДР", fr: "HILDR", pl: "HILDR", ko: "HILDR",
    de: "HILDR", it: "HILDR", es: "HILDR", "pt-PT": "HILDR", "pt-BR": "HILDR",
    th: "HILDR", ja: "HILDR", tr: "HILDR", "zh-CN": "HILDR", "zh-TW": "HILDR",
    ms: "HILDR", ar: "HILDR", id: "HILDR", uk: "HILDR"
  },
  "Knife": {
    en: "Knife", ru: "Нож", fr: "Couteau", pl: "Nóż", ko: "칼",
    de: "Messer", it: "Coltello", es: "Cuchillo", "pt-PT": "Faca", "pt-BR": "Faca",
    th: "มีด", ja: "ナイフ", tr: "Bıçak", "zh-CN": "匕首", "zh-TW": "匕首",
    ms: "Pisau", ar: "سكين", id: "Pisau", uk: "Ніж"
  },
  "Local": {
    en: "Local", ru: "Местные", fr: "Local", pl: "Lokalna", ko: "로컬",
    de: "Lokal", it: "Locale", es: "Local", "pt-PT": "Local", "pt-BR": "Local",
    th: "ท้องถิ่น", ja: "ローカル", tr: "Yerel", "zh-CN": "本地", "zh-TW": "本地",
    ms: "Tempatan", ar: "محلي", id: "Lokal", uk: "Місцева"
  },
  "Logistics": {
    en: "Logistics", ru: "Логистика", fr: "Logistique", pl: "Logistyka", ko: "군수",
    de: "Logistik", it: "Logistica", es: "Logística", "pt-PT": "Logística", "pt-BR": "Logística",
    th: "โลจิสติกส์", ja: "兵站", tr: "Lojistik", "zh-CN": "后勤", "zh-TW": "後勤",
    ms: "Logistik", ar: "إمداد", id: "Logistik", uk: "Логістика"
  },
  "Rare Only": {
    en: "Rare Only", ru: "Только редкие", fr: "Rares uniquement", pl: "Tylko rzadcy", ko: "희귀만",
    de: "Nur selten", it: "Solo rari", es: "Solo raros", "pt-PT": "Só raros", "pt-BR": "Apenas raros",
    th: "เฉพาะหายาก", ja: "レアのみ", tr: "Sadece nadir", "zh-CN": "仅稀有", "zh-TW": "僅稀有",
    ms: "Jarang sahaja", ar: "النادر فقط", id: "Hanya Langka", uk: "Лише рідкісні"
  },
  "Recon": {
    en: "Recon", ru: "Разведка", fr: "Reconnaissance", pl: "Rozpoznanie", ko: "정찰",
    de: "Aufklärung", it: "Ricognizione", es: "Reconocimiento", "pt-PT": "Reconhecimento", "pt-BR": "Reconhecimento",
    th: "ลาดตระเวน", ja: "偵察", tr: "Keşif", "zh-CN": "侦察", "zh-TW": "偵察",
    ms: "Tinjauan", ar: "استطلاع", id: "Pengintaian", uk: "Розвідка"
  },
  "Showdown": {
    en: "Showdown", ru: "Решающая схватка", fr: "Affrontement", pl: "Starcie", ko: "결전",
    de: "Showdown", it: "Resa dei conti", es: "Enfrentamiento", "pt-PT": "Confronto", "pt-BR": "Confronto",
    th: "ดวลตัดสิน", ja: "決戦", tr: "Hesaplaşma", "zh-CN": "决战", "zh-TW": "決戰",
    ms: "Pertarungan akhir", ar: "مواجهة حاسمة", id: "Pertarungan", uk: "Вирішальна сутичка"
  },
  "Uncommon Only": {
    en: "Uncommon Only", ru: "Только необычные", fr: "Inhabituels uniquement", pl: "Tylko niepospolici", ko: "고급만",
    de: "Nur ungewöhnlich", it: "Solo non comuni", es: "Solo poco comunes", "pt-PT": "Só incomuns", "pt-BR": "Apenas incomuns",
    th: "เฉพาะไม่ธรรมดา", ja: "アンコモンのみ", tr: "Sadece az yaygın", "zh-CN": "仅优秀", "zh-TW": "僅優秀",
    ms: "Tidak biasa sahaja", ar: "غير الشائع فقط", id: "Hanya Tidak Umum", uk: "Лише незвичайні"
  }
};

const operatorNames = [
  "Apollon", "Batya", "Boris", "Capisce", "Charon", "Chen li", "Craig", "David", "Diana",
  "Dmitry", "Dutch", "Ferry", "Hawk", "Jason", "JB", "Joe", "Kirin", "Klaus",
  "Kreig", "Lazarus", "Lens", "Mcmean", "Mechari", "Mia", "Miro", "Mishka", "Moses",
  "Owen", "Phoenix", "Ray", "Rick", "Rookie", "Shi", "Snek", "Spencer",
  "Syndrome", "Thor", "Travis", "Valera", "Varg", "Victor", "Whisper", "Wolf",
  "Zloy"
];

const operatorOverrides = {
  "Apollon": { ru: "АПОЛЛОН" },
  "Batya": { ru: "БАТЯ" },
  "Boris": { ru: "БОРИС" },
  "Capisce": { ru: "ДЕРЗКИЙ" },
  "Charon": { ru: "ХАРОН" },
  "Chen li": { ru: "ЧЕН ЛИ", ko: "첸 리", ja: "チェン・リー", "zh-CN": "陈立", "zh-TW": "陳立", ar: "تشين لي", uk: "Чень Лі" },
  "Craig": { ru: "КРЕЙГ" },
  "David": { ru: "ДЭВИД" },
  "Diana": { ru: "ДИАНА" },
  "Dmitry": { ru: "ДМИТРИЙ", uk: "Дмитро", ar: "دميتري" },
  "Dutch": { ru: "ДАТЧ" },
  "Ferry": { ru: "ФЕРРИ" },
  "Hawk": { ru: "ЯСТРЕБ" },
  "Jason": { ru: "ДЖЕЙСОН" },
  "JB": { ru: "ДЖЕЙ БИ" },
  "Joe": { ru: "ДЖО" },
  "Kirin": { ru: "КИРИН" },
  "Klaus": { ru: "КЛАУС" },
  "Kreig": { ru: "КРЕЙГ" },
  "Lazarus": { ru: "ЛАЗАРЬ" },
  "Lens": { ru: "ЛЕНС" },
  "Mcmean": { ru: "МАКМИН" },
  "Mechari": { ru: "МЕХАРИ" },
  "Mia": { ru: "МИЯ" },
  "Miro": { ru: "МИРО" },
  "Mishka": { ru: "МИШКА", uk: "Мішка", ar: "ميشكا" },
  "Moses": { ru: "МОИСЕЙ", fr: "Moïse", es: "Moisés", "pt-PT": "Moisés", "pt-BR": "Moisés", ar: "موسى", uk: "Мойсей" },
  "Owen": { ru: "ОУЭН" },
  "Phoenix": { ru: "ФЕНИКС" },
  "Ray": { ru: "РЭЙ" },
  "Rick": { ru: "РИК" },
  "Rookie": { ru: "НОВОБРАНЕЦ", fr: "Recrue", pl: "Rekrut", ko: "루키", de: "Neuling", it: "Recluta", es: "Novato", "pt-PT": "Recruta", "pt-BR": "Recruta", th: "มือใหม่", ja: "ルーキー", tr: "Çaylak", "zh-CN": "新兵", "zh-TW": "新兵", ms: "Rekrut", ar: "مبتدئ", id: "Pemula", uk: "Новачок" },
  "Shi": { ru: "ШИ" },
  "Snek": { ru: "СНЕК" },
  "Spencer": { ru: "СПЕНСЕР" },
  "Syndrome": { ru: "СИНДРОМ" },
  "Thor": { ru: "ТОР" },
  "Travis": { ru: "ТРЭВИС" },
  "Valera": { ru: "ВАЛЕРА" },
  "Varg": { ru: "ВАРГ" },
  "Victor": { ru: "ВИКТОР" },
  "Whisper": { ru: "ВИСПЕР", fr: "Murmure", pl: "Szept", ko: "위스퍼", de: "Flüstern", it: "Sussurro", es: "Susurro", "pt-PT": "Sussurro", "pt-BR": "Sussurro", th: "กระซิบ", ja: "ウィスパー", tr: "Fısıltı", "zh-CN": "低语", "zh-TW": "低語", ms: "Bisikan", ar: "همس", id: "Bisikan", uk: "Шепіт" },
  "Wolf": { ru: "ВУЛЬФ" },
  "Zloy": { ru: "ЗЛОЙ", uk: "Злий", ar: "زلوي" }
};

const operatorTranslations = Object.fromEntries(
  operatorNames.map(name => [name, { en: name, ...(operatorOverrides[name] || {}) }])
);

const operatorGroupTranslations = {
  "Outlaw": { en: "Outlaw", ru: "Бандиты" },
  "Military": { en: "Military", ru: "Военные" },
  "Guerilla": { en: "Guerilla", ru: "Повстанцы" },
  "Special Ops": { en: "Special Ops", ru: "Спецназ" },
  "Other operators": { en: "Other operators", ru: "Прочие оперативники" }
};

const uiTranslations = {
  title: {
    en: "Best operator placement for your clan:",
    ru: "Лучшее размещение оперативников для клана:",
    fr: "Meilleur placement des opérateurs pour votre clan :",
    pl: "Najlepsze rozmieszczenie operatorów dla klanu:",
    ko: "클랜을 위한 최적 오퍼레이터 배치:",
    de: "Beste Operator-Platzierung für deinen Clan:",
    it: "Miglior disposizione degli operatori per il clan:",
    es: "Mejor colocación de operadores para tu clan:",
    "pt-PT": "Melhor distribuição de operadores para o teu clã:",
    "pt-BR": "Melhor distribuição de operadores para seu clã:",
    th: "การจัดวางโอเปอเรเตอร์ที่ดีที่สุดสำหรับแคลน:",
    ja: "クラン向けの最適なオペレーター配置:",
    tr: "Klanın için en iyi operatör yerleşimi:",
    "zh-CN": "你的氏族最佳干员分配:",
    "zh-TW": "你的氏族最佳幹員分配:",
    ms: "Penempatan operator terbaik untuk klan anda:",
    ar: "أفضل توزيع للمشغلين لعشيرتك:",
    id: "Penempatan operator terbaik untuk klanmu:",
    uk: "Найкраще розміщення операторів для клану:"
  },
  skipped: {
    en: "skipped", ru: "пропущено", fr: "ignoré", pl: "pominięto", ko: "건너뜀",
    de: "übersprungen", it: "saltato", es: "omitido", "pt-PT": "ignorado", "pt-BR": "pulado",
    th: "ข้ามแล้ว", ja: "スキップ", tr: "atlandı", "zh-CN": "已跳过", "zh-TW": "已跳過",
    ms: "dilangkau", ar: "تم التخطي", id: "dilewati", uk: "пропущено"
  },
  noOperators: {
    en: "No operators", ru: "Нет оперативников", fr: "Aucun opérateur", pl: "Brak operatorów", ko: "오퍼레이터 없음",
    de: "Keine Operatoren", it: "Nessun operatore", es: "Sin operadores", "pt-PT": "Sem operadores", "pt-BR": "Sem operadores",
    th: "ไม่มีโอเปอเรเตอร์", ja: "オペレーターなし", tr: "Operatör yok", "zh-CN": "无干员", "zh-TW": "無幹員",
    ms: "Tiada operator", ar: "لا يوجد مشغلون", id: "Tidak ada operator", uk: "Немає операторів"
  },
  mustPickMission: {
    en: "❌ You must pick at least one mission.",
    ru: "❌ Вы должны выбрать хотя бы одну миссию.",
    fr: "❌ Vous devez choisir au moins une mission.",
    pl: "❌ Musisz wybrać co najmniej jedną misję.",
    ko: "❌ 최소 하나의 임무를 선택해야 합니다.",
    de: "❌ Du musst mindestens eine Mission auswählen.",
    it: "❌ Devi scegliere almeno una missione.",
    es: "❌ Debes elegir al menos una misión.",
    "pt-PT": "❌ Tens de escolher pelo menos uma missão.",
    "pt-BR": "❌ Você precisa escolher pelo menos uma missão.",
    th: "❌ คุณต้องเลือกอย่างน้อยหนึ่งภารกิจ",
    ja: "❌ 少なくとも1つのミッションを選択してください。",
    tr: "❌ En az bir görev seçmelisin.",
    "zh-CN": "❌ 你必须至少选择一个任务。",
    "zh-TW": "❌ 你必須至少選擇一個任務。",
    ms: "❌ Anda mesti memilih sekurang-kurangnya satu misi.",
    ar: "❌ يجب اختيار مهمة واحدة على الأقل.",
    id: "❌ Kamu harus memilih setidaknya satu misi.",
    uk: "❌ Потрібно вибрати хоча б одну місію."
  }
};

function addUiTranslations(key, values) {
  uiTranslations[key] = Object.fromEntries(
    languages.map(({ value }, index) => [value, values[index]])
  );
}

addUiTranslations("missionDone", [
  "M{mission} DONE ✓", "M{mission} ВЫПОЛНЕНО ✓", "M{mission} TERMINÉE ✓", "M{mission} UKOŃCZONA ✓",
  "M{mission} 완료 ✓", "M{mission} ERLEDIGT ✓", "M{mission} COMPLETATA ✓", "M{mission} COMPLETADA ✓",
  "M{mission} CONCLUÍDA ✓", "M{mission} CONCLUÍDA ✓", "M{mission} เสร็จแล้ว ✓", "M{mission} 完了 ✓",
  "M{mission} TAMAMLANDI ✓", "M{mission} 已完成 ✓", "M{mission} 已完成 ✓", "M{mission} SELESAI ✓",
  "اكتملت {mission} ✓", "{mission} SELESAI ✓", "M{mission} ЗАВЕРШЕНО ✓"
]);
addUiTranslations("reassignPrompt", [
  "{mission} is complete. Choose where to reassign each operator:", "Миссия {mission} завершена. Выберите новое назначение для каждого оперативника:",
  "{mission} est terminée. Choisissez la nouvelle mission de chaque opérateur :", "{mission} ukończona. Wybierz nowe przydziały operatorów:",
  "{mission} 완료. 각 오퍼레이터의 새 임무를 선택하세요:", "{mission} ist abgeschlossen. Wähle für jeden Operator eine neue Mission:",
  "{mission} completata. Scegli la nuova missione per ogni operatore:", "{mission} completada. Elige la nueva misión de cada operador:",
  "{mission} concluída. Escolha a nova missão de cada operador:", "{mission} concluída. Escolha a nova missão de cada operador:",
  "{mission} เสร็จแล้ว เลือกภารกิจใหม่ให้โอเปอเรเตอร์แต่ละคน:", "{mission} 完成。请选择每位干员的新任务：",
  "{mission} tamamlandı. Her operatör için yeni görevi seçin:", "任务 {mission} 已完成。请选择每名干员的新任务：",
  "任務 {mission} 已完成。請選擇每位幹員的新任務：", "{mission} selesai. Pilih misi baharu untuk setiap operator:",
  "اكتملت {mission}. اختر المهمة الجديدة لكل مشغّل:", "{mission} selesai. Pilih misi baru untuk setiap operator:",
  "{mission} завершено. Виберіть нове завдання для кожного оперативника:"
]);
addUiTranslations("selectOperator", [
  "Select an operator", "Выберите оперативника", "Sélectionner un opérateur", "Wybierz operatora", "오퍼레이터 선택",
  "Operator auswählen", "Seleziona un operatore", "Selecciona un operador", "Selecionar operador", "Selecionar operador",
  "เลือกโอเปอเรเตอร์", "オペレーターを選択", "Operatör seçin", "选择干员", "選擇幹員", "Pilih operator",
  "اختر مشغّلاً", "Pilih operator", "Виберіть оперативника"
]);
addUiTranslations("selectDestination", [
  "Choose a destination mission", "Выберите целевую миссию", "Choisir une mission de destination", "Wybierz misję docelową",
  "이동할 임무 선택", "Zielmission auswählen", "Scegli la missione di destinazione", "Elige la misión de destino",
  "Escolher missão de destino", "Escolher missão de destino", "เลือกภารกิจปลายทาง", "移至任务", "Hedef görevi seçin",
  "选择目标任务", "選擇目標任務", "Pilih misi destinasi", "اختر المهمة الوجهة", "Pilih misi tujuan", "Виберіть цільову місію"
]);
addUiTranslations("assignmentReview", [
  "Review the new assignments before saving:", "Проверьте новые назначения перед сохранением:", "Vérifiez les nouvelles affectations avant l’enregistrement :",
  "Sprawdź nowe przydziały przed zapisaniem:", "저장하기 전에 새 배정을 확인하세요:", "Prüfe die neuen Zuweisungen vor dem Speichern:",
  "Controlla i nuovi incarichi prima di salvare:", "Revisa las nuevas asignaciones antes de guardar:",
  "Revise as novas atribuições antes de guardar:", "Revise as novas atribuições antes de salvar:",
  "ตรวจสอบการจัดสรรใหม่ก่อนบันทึก:", "保存前に新しい割り当てを確認してください：", "Kaydetmeden önce yeni atamaları gözden geçirin:",
  "保存前请检查新的分配：", "儲存前請確認新的分配：", "Semak tugasan baharu sebelum menyimpan:", "راجع التعيينات الجديدة قبل الحفظ:",
  "Tinjau penugasan baru sebelum menyimpan:", "Перевірте нові призначення перед збереженням:"
]);
addUiTranslations("confirm", [
  "Confirm & save", "Подтвердить и сохранить", "Confirmer et enregistrer", "Potwierdź i zapisz", "확인 및 저장",
  "Bestätigen und speichern", "Conferma e salva", "Confirmar y guardar", "Confirmar e guardar", "Confirmar e salvar",
  "ยืนยันและบันทึก", "確認して保存", "Onayla ve kaydet", "确认并保存", "確認並儲存", "Sahkan dan simpan",
  "تأكيد وحفظ", "Konfirmasi dan simpan", "Підтвердити й зберегти"
]);
addUiTranslations("cancel", [
  "Cancel", "Отмена", "Annuler", "Anuluj", "취소", "Abbrechen", "Annulla", "Cancelar", "Cancelar", "Cancelar",
  "ยกเลิก", "キャンセル", "İptal", "取消", "取消", "Batal", "إلغاء", "Batal", "Скасувати"
]);
addUiTranslations("assignAnother", [
  "Assign another operator", "Назначить другого оперативника", "Affecter un autre opérateur", "Przydziel kolejnego operatora",
  "다른 오퍼레이터 배정", "Weiteren Operator zuweisen", "Assegna un altro operatore", "Asignar otro operador",
  "Atribuir outro operador", "Atribuir outro operador", "จัดสรรโอเปอเรเตอร์อีกคน", "別のオペレーターを割り当て",
  "Başka operatör ata", "分配另一名干员", "分配另一位幹員", "Tugaskan operator lain", "تعيين مشغّل آخر",
  "Tugaskan operator lain", "Призначити іншого оперативника"
]);
addUiTranslations("completeSuccess", [
  "Mission completed and assignments saved.", "Миссия завершена, назначения сохранены.", "Mission terminée et affectations enregistrées.",
  "Misja ukończona, przydziały zapisano.", "임무 완료 및 배정 저장됨.", "Mission abgeschlossen und Zuweisungen gespeichert.",
  "Missione completata e incarichi salvati.", "Misión completada y asignaciones guardadas.", "Missão concluída e atribuições guardadas.",
  "Missão concluída e atribuições salvas.", "ภารกิจเสร็จสิ้นและบันทึกการจัดสรรแล้ว", "ミッション完了、割り当てを保存しました。",
  "Görev tamamlandı ve atamalar kaydedildi.", "任务已完成，分配已保存。", "任務已完成，分配已儲存。", "Misi selesai dan tugasan disimpan.",
  "اكتملت المهمة وحُفظت التعيينات.", "Misi selesai dan penugasan tersimpan.", "Завдання завершено, призначення збережено."
]);
addUiTranslations("cancelSuccess", [
  "Reassignment cancelled; no changes were saved.", "Переназначение отменено; изменения не сохранены.",
  "Réaffectation annulée ; aucune modification n’a été enregistrée.", "Anulowano zmianę przydziałów; nie zapisano zmian.",
  "재배정이 취소되어 변경 사항이 저장되지 않았습니다.", "Neuzuweisung abgebrochen; Änderungen wurden nicht gespeichert.",
  "Riassegnazione annullata; le modifiche non sono state salvate.", "Reasignación cancelada; no se guardaron los cambios.",
  "Reatribuição cancelada; as alterações não foram guardadas.", "Reatribuição cancelada; as alterações não foram salvas.",
  "ยกเลิกการจัดสรรใหม่แล้ว ไม่มีการบันทึกการเปลี่ยนแปลง", "再割り当てをキャンセルしました。変更は保存されていません。",
  "Yeniden atama iptal edildi; değişiklikler kaydedilmedi.", "已取消重新分配；更改未保存。", "已取消重新分配；變更未儲存。",
  "Penugasan semula dibatalkan; perubahan tidak disimpan.", "أُلغيت إعادة التعيين؛ لم تُحفظ أي تغييرات.",
  "Penugasan ulang dibatalkan; perubahan tidak disimpan.", "Перепризначення скасовано; зміни не збережено."
]);
addUiTranslations("missionInProgress", [
  "Another user is editing this mission, or this interaction is no longer active.", "Другой пользователь уже меняет эту миссию или срок взаимодействия истёк.",
  "Un autre utilisateur modifie cette mission, ou cette interaction n’est plus active.", "Inny użytkownik edytuje tę misję lub ta interakcja nie jest już aktywna.",
  "다른 사용자가 이 임무를 편집 중이거나 상호작용이 만료되었습니다.", "Ein anderer Nutzer bearbeitet diese Mission oder diese Interaktion ist nicht mehr aktiv.",
  "Un altro utente sta modificando questa missione oppure l’interazione non è più attiva.", "Otro usuario está editando esta misión o esta interacción ya no está activa.",
  "Outro utilizador está a editar esta missão ou esta interação já não está ativa.", "Outro usuário está editando esta missão ou esta interação não está mais ativa.",
  "ผู้ใช้อื่นกำลังแก้ไขภารกิจนี้ หรือการโต้ตอบนี้หมดอายุแล้ว", "別のユーザーが編集中か、この操作は有効ではなくなりました。",
  "Başka bir kullanıcı bu görevi düzenliyor veya bu etkileşim artık etkin değil.", "另一位用户正在编辑此任务，或此交互已失效。",
  "另一位使用者正在編輯此任務，或此互動已失效。", "Pengguna lain sedang menyunting misi ini atau interaksi ini tidak lagi aktif.",
  "مستخدم آخر يعدّل هذه المهمة، أو لم يعد هذا التفاعل نشطاً.", "Pengguna lain sedang mengedit misi ini atau interaksi ini sudah tidak aktif.",
  "Інший користувач редагує це завдання або ця взаємодія вже неактивна."
]);
addUiTranslations("notAllowed", [
  "You need the Manage Server permission to complete missions.", "Для завершения миссий требуется право «Управление сервером».",
  "Vous devez disposer de la permission Gérer le serveur pour terminer les missions.", "Do ukończenia misji potrzebujesz uprawnienia Zarządzanie serwerem.",
  "임무를 완료하려면 서버 관리 권한이 필요합니다.", "Zum Abschließen von Missionen benötigst du die Berechtigung „Server verwalten“.",
  "Per completare le missioni serve il permesso Gestire il server.", "Necesitas el permiso Gestionar servidor para completar misiones.",
  "Precisas da permissão Gerir servidor para concluir missões.", "Você precisa da permissão Gerenciar servidor para concluir missões.",
  "คุณต้องมีสิทธิ์จัดการเซิร์ฟเวอร์เพื่อทำภารกิจให้เสร็จ", "ミッションを完了するにはサーバー管理権限が必要です。",
  "Görevleri tamamlamak için Sunucuyu Yönet izni gerekir.", "完成任务需要“管理服务器”权限。", "完成任務需要「管理伺服器」權限。",
  "Anda memerlukan kebenaran Urus Pelayan untuk menyelesaikan misi.", "تحتاج إلى صلاحية إدارة الخادم لإكمال المهام.",
  "Anda memerlukan izin Kelola Server untuk menyelesaikan misi.", "Щоб завершити завдання, потрібен дозвіл «Керування сервером»."
]);
addUiTranslations("workflowExpired", [
  "This mission workflow has expired. Generate a new mission plan to continue.", "Срок действия процесса истёк. Создайте новый план миссий.",
  "Ce processus de mission a expiré. Générez un nouveau plan pour continuer.", "Ten proces misji wygasł. Wygeneruj nowy plan misji.",
  "임무 진행이 만료되었습니다. 계속하려면 새 임무 계획을 생성하세요.", "Dieser Missionsablauf ist abgelaufen. Erstelle einen neuen Missionsplan.",
  "Questo flusso missione è scaduto. Genera un nuovo piano per continuare.", "Este flujo de misión ha caducado. Genera un nuevo plan para continuar.",
  "Este fluxo de missão expirou. Gere um novo plano para continuar.", "Este fluxo de missão expirou. Gere um novo plano para continuar.",
  "ขั้นตอนภารกิจนี้หมดอายุแล้ว สร้างแผนภารกิจใหม่เพื่อดำเนินการต่อ", "このミッションの有効期限が切れました。新しい計画を作成してください。",
  "Bu görev akışının süresi doldu. Devam etmek için yeni bir görev planı oluşturun.", "此任务流程已过期。请生成新的任务计划以继续。",
  "此任務流程已過期。請產生新的任務計畫以繼續。", "Aliran misi ini telah tamat tempoh. Jana pelan misi baharu untuk meneruskan.",
  "انتهت صلاحية سير المهمة. أنشئ خطة مهام جديدة للمتابعة.", "Alur misi ini telah kedaluwarsa. Buat rencana misi baru untuk melanjutkan.",
  "Термін дії процесу завершився. Створіть новий план місій, щоб продовжити."
]);
addUiTranslations("invalidAssignment", [
  "That operator or destination is not valid for this mission.", "Недопустимый оперативник или целевая миссия.",
  "Cet opérateur ou cette mission de destination n’est pas valide.", "Ten operator lub misja docelowa jest nieprawidłowa.",
  "이 오퍼레이터 또는 목적지 임무는 유효하지 않습니다.", "Dieser Operator oder diese Zielmission ist ungültig.",
  "Operatore o missione di destinazione non valido.", "El operador o la misión de destino no son válidos.",
  "Operador ou missão de destino inválido.", "Operador ou missão de destino inválido.", "โอเปอเรเตอร์หรือภารกิจปลายทางไม่ถูกต้อง",
  "オペレーターまたは移動先のミッションが無効です。", "Operatör veya hedef görev geçerli değil.", "该干员或目标任务无效。",
  "該幹員或目標任務無效。", "Operator atau misi destinasi tidak sah.", "المشغّل أو المهمة الوجهة غير صالح.",
  "Operator atau misi tujuan tidak valid.", "Оперативник або цільове завдання недійсні."
]);
addUiTranslations("noOperatorsToReassign", [
  "There are no operators assigned to this mission.", "На эту миссию не назначены оперативники.", "Aucun opérateur n’est affecté à cette mission.",
  "Do tej misji nie przypisano operatorów.", "이 임무에 배정된 오퍼레이터가 없습니다.", "Dieser Mission sind keine Operatoren zugewiesen.",
  "Nessun operatore assegnato a questa missione.", "No hay operadores asignados a esta misión.",
  "Não há operadores atribuídos a esta missão.", "Não há operadores atribuídos a esta missão.", "ไม่มีโอเปอเรเตอร์ที่ได้รับมอบหมายในภารกิจนี้",
  "このミッションに割り当てられたオペレーターはいません。", "Bu göreve atanmış operatör yok.", "此任务没有分配干员。",
  "此任務沒有分配幹員。", "Tiada operator ditugaskan kepada misi ini.", "لا يوجد مشغّلون معيّنون لهذه المهمة.",
  "Tidak ada operator yang ditugaskan ke misi ini.", "На це завдання не призначено оперативників."
]);
addUiTranslations("missionCompleted", [
  "completed", "завершена", "terminée", "ukończona", "완료", "abgeschlossen", "completata", "completada", "concluída",
  "concluída", "เสร็จสิ้น", "完了", "tamamlandı", "已完成", "已完成", "selesai", "مكتملة", "selesai", "завершено"
]);
addUiTranslations("refreshFailed", [
  "Assignments were saved, but the original mission message could not be refreshed.", "Назначения сохранены, но исходное сообщение о миссиях не удалось обновить.",
  "Les affectations sont enregistrées, mais le message de mission d’origine n’a pas pu être actualisé.",
  "Przydziały zapisano, ale nie udało się odświeżyć pierwotnej wiadomości.", "배정은 저장했지만 기존 임무 메시지를 새로 고칠 수 없습니다.",
  "Zuweisungen gespeichert, aber die ursprüngliche Missionsnachricht konnte nicht aktualisiert werden.",
  "Incarichi salvati, ma non è stato possibile aggiornare il messaggio missione originale.",
  "Asignaciones guardadas, pero no se pudo actualizar el mensaje de misión original.",
  "Atribuições guardadas, mas não foi possível atualizar a mensagem de missão original.",
  "Atribuições salvas, mas não foi possível atualizar a mensagem de missão original.",
  "บันทึกการจัดสรรแล้ว แต่ไม่สามารถรีเฟรชข้อความภารกิจเดิมได้", "割り当ては保存されましたが、元のミッションメッセージを更新できませんでした。",
  "Atamalar kaydedildi ancak özgün görev mesajı yenilenemedi.", "分配已保存，但无法刷新原任务消息。",
  "分配已儲存，但無法重新整理原任務訊息。", "Tugasan disimpan tetapi mesej misi asal tidak dapat dikemas kini.",
  "حُفظت التعيينات، لكن تعذّر تحديث رسالة المهمة الأصلية.", "Penugasan tersimpan, tetapi pesan misi asli tidak dapat diperbarui.",
  "Призначення збережено, але не вдалося оновити початкове повідомлення про місію."
]);
addUiTranslations("workflowUnavailable", [
  "The mission reassignment workflow could not be started. Please try again later.", "Не удалось запустить переназначение миссий. Повторите попытку позже.",
  "Impossible de démarrer le processus de réaffectation. Réessayez plus tard.", "Nie udało się uruchomić zmiany przydziałów. Spróbuj ponownie później.",
  "임무 재배정 절차를 시작할 수 없습니다. 나중에 다시 시도하세요.", "Der Neuzuweisungsablauf konnte nicht gestartet werden. Versuche es später erneut.",
  "Impossibile avviare la riassegnazione. Riprova più tardi.", "No se pudo iniciar la reasignación. Inténtalo más tarde.",
  "Não foi possível iniciar a reatribuição. Tente novamente mais tarde.", "Não foi possível iniciar a reatribuição. Tente novamente mais tarde.",
  "เริ่มขั้นตอนจัดสรรภารกิจใหม่ไม่สำเร็จ โปรดลองอีกครั้งภายหลัง", "再割り当てを開始できませんでした。後でもう一度お試しください。",
  "Görev yeniden atama akışı başlatılamadı. Lütfen daha sonra tekrar deneyin.", "无法启动任务重新分配流程。请稍后重试。",
  "無法啟動任務重新分配流程。請稍後再試。", "Aliran penugasan semula misi tidak dapat dimulakan. Cuba lagi kemudian.",
  "تعذّر بدء إعادة تعيين المهام. يُرجى المحاولة لاحقاً.", "Alur penugasan ulang misi gagal dimulai. Coba lagi nanti.",
  "Не вдалося розпочати перепризначення місій. Спробуйте пізніше."
]);
addUiTranslations("previousPage", [
  "Previous page", "Предыдущая страница", "Page précédente", "Poprzednia strona", "이전 페이지", "Vorherige Seite",
  "Pagina precedente", "Página anterior", "Página anterior", "Página anterior", "หน้าก่อนหน้า", "前のページ",
  "Önceki sayfa", "上一页", "上一頁", "Halaman sebelumnya", "الصفحة السابقة", "Halaman sebelumnya", "Попередня сторінка"
]);
addUiTranslations("nextPage", [
  "Next page", "Следующая страница", "Page suivante", "Następna strona", "다음 페이지", "Nächste Seite",
  "Pagina successiva", "Página siguiente", "Página seguinte", "Página seguinte", "หน้าถัดไป", "次のページ",
  "Sonraki sayfa", "下一页", "下一頁", "Halaman seterusnya", "الصفحة التالية", "Halaman berikutnya", "Наступна сторінка"
]);
addUiTranslations("noFutureMissions", [
  "{mission} is complete. No later missions were selected; confirm to finish this plan.",
  "Миссия {mission} завершена. Следующие миссии не выбраны; подтвердите завершение плана.",
  "{mission} est terminée. Aucune mission suivante n’a été sélectionnée ; confirmez pour terminer ce plan.",
  "{mission} ukończona. Nie wybrano kolejnych misji; potwierdź, aby zakończyć plan.",
  "{mission} 완료. 다음 임무가 선택되지 않았습니다. 확인하여 계획을 마치세요.",
  "{mission} ist abgeschlossen. Es wurden keine weiteren Missionen ausgewählt; bestätige den Abschluss des Plans.",
  "{mission} completata. Non sono state selezionate missioni successive; conferma per terminare il piano.",
  "{mission} completada. No se seleccionaron misiones posteriores; confirma para finalizar el plan.",
  "{mission} concluída. Não foram selecionadas missões seguintes; confirme para terminar o plano.",
  "{mission} concluída. Nenhuma missão posterior foi selecionada; confirme para encerrar o plano.",
  "{mission} เสร็จแล้ว ไม่มีการเลือกภารกิจถัดไป ยืนยันเพื่อจบแผนนี้",
  "{mission} 完成。未选择后续任务；确认以完成此计划。",
  "{mission} tamamlandı. Sonraki görev seçilmedi; planı bitirmek için onaylayın.",
  "任务 {mission} 已完成。未选择后续任务；请确认以结束此计划。",
  "任務 {mission} 已完成。未選擇後續任務；請確認以結束此計畫。",
  "{mission} selesai. Tiada misi seterusnya dipilih; sahkan untuk menamatkan pelan ini.",
  "اكتملت {mission}. لم تُحدّد مهام لاحقة؛ أكّد لإنهاء هذه الخطة.",
  "{mission} selesai. Tidak ada misi berikutnya yang dipilih; konfirmasi untuk menyelesaikan rencana ini.",
  "{mission} завершено. Наступні місії не вибрано; підтвердьте завершення плану."
]);
addUiTranslations("automaticReassignmentPreview", [
  "{mission} is complete. These operators will move automatically to the best remaining selected missions based on their ratings. Confirm to save:",
  "Миссия {mission} завершена. Оперативники будут автоматически переназначены на лучшие из оставшихся выбранных миссий по оценкам. Подтвердите сохранение:",
  "{mission} est terminée. Ces opérateurs seront automatiquement affectés aux meilleures missions sélectionnées restantes selon leurs valeurs. Confirmez pour enregistrer :",
  "{mission} ukończona. Operatorzy zostaną automatycznie przeniesieni do najlepszych pozostałych wybranych misji według ocen. Potwierdź zapis:",
  "{mission} 완료. 오퍼레이터가 점수에 따라 남은 선택 임무 중 가장 적합한 임무로 자동 이동됩니다. 저장을 확인하세요:",
  "{mission} ist abgeschlossen. Diese Operatoren werden anhand ihrer Werte automatisch den besten verbleibenden ausgewählten Missionen zugewiesen. Bestätige das Speichern:",
  "{mission} completata. Gli operatori verranno assegnati automaticamente alle migliori missioni selezionate rimanenti in base ai valori. Conferma per salvare:",
  "{mission} completada. Estos operadores se asignarán automáticamente a las mejores misiones seleccionadas restantes según sus valores. Confirma para guardar:",
  "{mission} concluída. Estes operadores serão atribuídos automaticamente às melhores missões selecionadas restantes com base nos valores. Confirme para guardar:",
  "{mission} concluída. Estes operadores serão atribuídos automaticamente às melhores missões selecionadas restantes com base nos valores. Confirme para salvar:",
  "{mission} เสร็จแล้ว โอเปอเรเตอร์จะถูกจัดสรรไปยังภารกิจที่เลือกซึ่งเหลืออยู่และเหมาะสมที่สุดโดยอัตโนมัติตามคะแนน ยืนยันเพื่อบันทึก:",
  "{mission} 完成。系统将根据评分自动把这些干员分配到剩余已选任务中最合适的任务。确认保存：",
  "{mission} tamamlandı. Bu operatörler puanlarına göre kalan seçili görevlerin en iyilerine otomatik atanacak. Kaydetmek için onaylayın:",
  "任务 {mission} 已完成。系统将根据评分自动把这些干员分配到剩余已选任务中最合适的任务。确认保存：",
  "任務 {mission} 已完成。系統將根據評分自動把這些幹員分配到剩餘已選任務中最合適的任務。確認儲存：",
  "{mission} selesai. Operator ini akan ditugaskan secara automatik ke misi terpilih yang masih ada dan paling sesuai berdasarkan skor. Sahkan untuk menyimpan:",
  "اكتملت {mission}. سيُنقل هؤلاء المشغّلون تلقائياً إلى أفضل المهام المختارة المتبقية وفقاً للتقييمات. أكّد للحفظ:",
  "{mission} selesai. Operator ini akan otomatis ditempatkan ke misi pilihan tersisa yang paling sesuai berdasarkan nilai. Konfirmasi untuk menyimpan:",
  "{mission} завершено. Оперативників буде автоматично призначено на найкращі з решти вибраних завдань за оцінками. Підтвердьте збереження:"
]);
addUiTranslations("planComplete", [
  "All selected missions are complete.", "Все выбранные миссии завершены.", "Toutes les missions sélectionnées sont terminées.",
  "Wszystkie wybrane misje zostały ukończone.", "선택한 모든 임무가 완료되었습니다.", "Alle ausgewählten Missionen sind abgeschlossen.",
  "Tutte le missioni selezionate sono completate.", "Todas las misiones seleccionadas están completas.",
  "Todas as missões selecionadas foram concluídas.", "Todas as missões selecionadas foram concluídas.",
  "ภารกิจที่เลือกทั้งหมดเสร็จสิ้นแล้ว", "選択したすべてのミッションが完了しました。", "Seçilen tüm görevler tamamlandı.",
  "所有已选任务均已完成。", "所有已選任務均已完成。", "Semua misi yang dipilih telah selesai.",
  "اكتملت جميع المهام المختارة.", "Semua misi yang dipilih telah selesai.", "Усі вибрані завдання завершено."
]);

function normalizeLanguage(language) {
  return languages.some(item => item.value === language) ? language : "en";
}

function translateFrom(table, key, language) {
  const lang = normalizeLanguage(language);
  return (table[key] && (table[key][lang] || table[key].en)) || key;
}

function translateMission(name, language) {
  return translateFrom(missionTranslations, name, language);
}

function translateOperator(name, language) {
  if (normalizeLanguage(language) === "ru" && typeof name === "string") {
    const canonicalName = operatorNames.find(
      operatorName => operatorName.toLowerCase() === name.toLowerCase()
    );
    if (canonicalName) return translateFrom(operatorTranslations, canonicalName, language);
  }
  return translateFrom(operatorTranslations, name, language);
}

function translateOperatorGroup(name, language) {
  return translateFrom(operatorGroupTranslations, name, language);
}

function translateUi(key, language) {
  return translateFrom(uiTranslations, key, language);
}

module.exports = {
  languages,
  translateMission,
  translateOperator,
  translateOperatorGroup,
  translateUi,
  normalizeLanguage,
  uiTranslations
};

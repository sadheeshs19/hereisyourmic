import type { Lang } from './questions';
import { useStore } from './store';

const en = {
  next: 'Continue', back: 'Back', close: 'Close', done: 'Done',
  o1: 'Which language helps you most?', o1b: 'The exam is in German. Explanations will be in this language.',
  o2: 'When is your oral exam?', o2b: 'We’ll count down with you. You can change this later.', noDate: 'I don’t have a date yet', day: 'Day', month: 'Month', year: 'Year', badDate: 'Choose a date from today on.',
  o3: 'Answer out loud, like in the exam', o3a: 'The examiner asks you in German.', o3b: 'You answer by speaking. Typing works too.', o3c: 'You see what you covered and what was missing.', start: 'Start my first question',
  daysLeft: 'days until your exam', today: 'Your exam is today. Good luck!', setDate: 'Set your exam date', past: 'How did it go? Set a new date to keep practising.', plan: 'New questions a day to finish in time: {n}', planDone: 'You’ve practised every question. Keep doing mock exams.',
  mock: 'Full mock oral', mockB: '15 minutes with follow-up questions. Results at the end.', free: 'First practice exam', freeB: '5 questions, with help after each one', freeTag: 'Free', begin: 'Start',
  topics: 'Practise by topic', practised: '{a} of {b} practised', last: 'Last mock oral', none: 'No mock oral yet',
  q: 'Question {a} of {b}', fu: 'Follow-up question', listen: 'Listen', show: 'Show translation', hide: 'Hide translation',
  speak: 'Tap and answer in German', stop: 'Listening. Tap to stop', type: 'Your answer in German', check: 'Check my answer', submit: 'Next question', idk: 'I don’t know', checking: 'Checking…',
  noMic: 'The microphone is off. Turn it on in your iPhone settings, or type your answer.', openSettings: 'Open settings', micFail: 'Voice input didn’t work. Try again or type your answer.', empty: 'Say or type a few words first.',
  pts: 'key points covered', said: 'You said this', miss: 'Add this', model: 'A strong answer', tip: 'Tip', law: 'Law', nextQ: 'Next question', result: 'See my result',
  auto: 'This check looks for key words. It can miss a correct answer said in another way.', ai: 'Checked by AI. It can make mistakes.',
  leave: 'Stop this session?', leaveB: 'Your answers so far won’t count as a result.', stay: 'Keep going', leaveOk: 'Stop', time: 'Time is up. Here is your result.',
  pass: 'At or above the 50% line', fail: 'Below the 50% line for now', yours: 'Your answer', noAns: 'No answer', again: 'Practise again', home: 'Home', review: 'Your answers',
  pw: 'Walk in ready for all nine topics', p1: 'All 28 questions and 8 follow-ups', p2: 'Unlimited 15-minute mock orals', p3: 'Help in Arabic, Turkish and English', p4: 'A daily plan up to your exam date', once: 'Pay once. No subscription.', buy: 'Unlock everything', restore: 'Restore purchase', terms: 'Terms', privacy: 'Privacy', test: 'Test build: this unlocks the app without paying.',
  noPrice: 'The price didn’t load. Check your internet connection.', retry: 'Try again',
  soon: 'Not available yet', soonB: 'Purchases turn on once the app is in the store.', failBuy: 'The purchase didn’t go through', tryAgain: 'Please try again.', restored: 'Your purchase is active again.', nothing: 'No purchase found', nothingB: 'We couldn’t find a purchase on this Apple account.', price: 'one-time payment',
  settings: 'Settings', language: 'Language', examDate: 'Exam date', change: 'Change', full: 'Full trainer', active: 'Unlocked. Thank you!', inactive: 'Not unlocked', see: 'See what’s included', aiT: 'AI scoring', aiB: 'Sends the text of your answers to our server and to Claude, an AI by Anthropic, for a smarter check. Your voice recording and name are not sent.', reset: 'Delete my progress', resetB: 'This removes your answers and results from this phone. Your purchase stays.', cancel: 'Cancel', del: 'Delete', help: 'Contact support',
  foot: 'An independent practice app. Not connected to any IHK, and not legal advice. These are practice questions, not the real exam questions.',
};
export type T = typeof en;
const ar: T = {
  next: 'متابعة', back: 'رجوع', close: 'إغلاق', done: 'تم',
  o1: 'ما اللغة التي تساعدك أكثر؟', o1b: 'الامتحان بالألمانية، لكن الشرح سيكون بهذه اللغة.',
  o2: 'متى امتحانك الشفهي؟', o2b: 'سنعدّ الأيام معك. يمكنك تغيير الموعد لاحقًا.', noDate: 'ليس لدي موعد بعد', day: 'اليوم', month: 'الشهر', year: 'السنة', badDate: 'اختر تاريخًا من اليوم فصاعدًا.',
  o3: 'أجب بصوتك كما في الامتحان', o3a: 'يسألك الممتحن بالألمانية.', o3b: 'تجيب بالكلام، ويمكنك الكتابة أيضًا.', o3c: 'ترى ما ذكرته وما ينقص إجابتك.', start: 'ابدأ سؤالي الأول',
  daysLeft: 'يومًا حتى امتحانك', today: 'امتحانك اليوم. بالتوفيق!', setDate: 'حدد موعد امتحانك', past: 'كيف كان الامتحان؟ حدد موعدًا جديدًا لمواصلة التدريب.', plan: 'عدد الأسئلة الجديدة يوميًا لتنتهي في الوقت المناسب: {n}', planDone: 'تدربت على كل الأسئلة. واصل محاكاة الامتحان.',
  mock: 'محاكاة كاملة للامتحان الشفهي', mockB: '15 دقيقة مع أسئلة متابعة، والنتيجة في النهاية.', free: 'امتحانك التدريبي الأول', freeB: '5 أسئلة مع مساعدة بعد كل سؤال', freeTag: 'مجاني', begin: 'ابدأ',
  topics: 'تدرّب حسب الموضوع', practised: 'تدربت على {a} من {b}', last: 'آخر محاكاة', none: 'لم تُجرِ محاكاة بعد',
  q: 'السؤال {a} من {b}', fu: 'سؤال متابعة', listen: 'استمع', show: 'أظهر الترجمة', hide: 'أخفِ الترجمة',
  speak: 'اضغط وأجب بالألمانية', stop: 'نستمع إليك. اضغط للإيقاف', type: 'إجابتك بالألمانية', check: 'تحقّق من إجابتي', submit: 'السؤال التالي', idk: 'لا أعرف', checking: 'جارٍ التحقق…',
  noMic: 'الميكروفون مغلق. فعّله من إعدادات الآيفون أو اكتب إجابتك.', openSettings: 'افتح الإعدادات', micFail: 'لم يعمل الإدخال الصوتي. حاول مرة أخرى أو اكتب إجابتك.', empty: 'قل أو اكتب بضع كلمات أولًا.',
  pts: 'من النقاط الأساسية ذكرتها', said: 'ذكرتَ هذا', miss: 'أضف هذا', model: 'إجابة قوية', tip: 'نصيحة', law: 'القانون', nextQ: 'السؤال التالي', result: 'اعرض نتيجتي',
  auto: 'هذا الفحص يبحث عن كلمات أساسية، وقد لا يتعرف على إجابة صحيحة بصياغة مختلفة.', ai: 'فُحصت الإجابة بالذكاء الاصطناعي، وقد يخطئ.',
  leave: 'هل تريد إيقاف الجلسة؟', leaveB: 'لن تُحتسب إجاباتك حتى الآن كنتيجة.', stay: 'أكمل', leaveOk: 'إيقاف', time: 'انتهى الوقت. هذه نتيجتك.',
  pass: 'وصلت إلى حد 50% أو تجاوزته', fail: 'ما زلت تحت حد 50% حاليًا', yours: 'إجابتك', noAns: 'لا توجد إجابة', again: 'تدرّب مرة أخرى', home: 'الرئيسية', review: 'إجاباتك',
  pw: 'ادخل الامتحان مستعدًا لكل المواضيع التسعة', p1: 'كل الأسئلة: 28 سؤالًا و8 أسئلة متابعة', p2: 'محاكاة مدتها 15 دقيقة بلا حدود', p3: 'مساعدة بالعربية والتركية والإنجليزية', p4: 'خطة يومية حتى موعد امتحانك', once: 'دفعة واحدة. بدون اشتراك.', buy: 'افتح كل المحتوى', restore: 'استعادة الشراء', terms: 'الشروط', privacy: 'الخصوصية', test: 'نسخة اختبار: يُفتح التطبيق بدون دفع.',
  noPrice: 'لم يتم تحميل السعر. تحقق من اتصالك بالإنترنت.', retry: 'حاول مرة أخرى',
  soon: 'غير متاح بعد', soonB: 'يبدأ الشراء عندما يصبح التطبيق في المتجر.', failBuy: 'لم تتم عملية الشراء', tryAgain: 'حاول مرة أخرى.', restored: 'تم تفعيل الشراء من جديد.', nothing: 'لا يوجد شراء سابق', nothingB: 'لم نجد عملية شراء على حساب Apple هذا.', price: 'دفعة واحدة',
  settings: 'الإعدادات', language: 'اللغة', examDate: 'موعد الامتحان', change: 'تغيير', full: 'المدرّب الكامل', active: 'مفتوح. شكرًا لك!', inactive: 'غير مفتوح', see: 'شاهد ما يتضمنه', aiT: 'التقييم بالذكاء الاصطناعي', aiB: 'يُرسل نص إجاباتك إلى خادمنا وإلى Claude، وهو ذكاء اصطناعي من Anthropic، لفحص أدق. لا نرسل تسجيل صوتك ولا اسمك.', reset: 'احذف تقدمي', resetB: 'سيحذف هذا إجاباتك ونتائجك من هذا الهاتف. يبقى الشراء كما هو.', cancel: 'إلغاء', del: 'حذف', help: 'تواصل مع الدعم',
  foot: 'تطبيق تدريب مستقل. لا علاقة له بأي غرفة تجارة وصناعة (IHK)، وليس استشارة قانونية. هذه أسئلة تدريب وليست أسئلة الامتحان الحقيقية.',
};
const tr: T = {
  next: 'Devam', back: 'Geri', close: 'Kapat', done: 'Tamam',
  o1: 'Sana en çok hangi dil yardımcı olur?', o1b: 'Sınav Almancadır. Açıklamalar bu dilde olacak.',
  o2: 'Sözlü sınavın ne zaman?', o2b: 'Günleri seninle birlikte sayacağız. Sonra değiştirebilirsin.', noDate: 'Henüz tarihim yok', day: 'Gün', month: 'Ay', year: 'Yıl', badDate: 'Bugün veya sonrası için bir tarih seç.',
  o3: 'Sınavdaki gibi sesli cevapla', o3a: 'Sınav görevlisi sana Almanca sorar.', o3b: 'Konuşarak cevaplarsın. Yazmak da olur.', o3c: 'Neleri söylediğini ve nelerin eksik olduğunu görürsün.', start: 'İlk soruma başla',
  daysLeft: 'gün kaldı', today: 'Sınavın bugün. Başarılar!', setDate: 'Sınav tarihini gir', past: 'Nasıl geçti? Çalışmaya devam etmek için yeni tarih gir.', plan: 'Zamanında bitirmek için günlük yeni soru: {n}', planDone: 'Tüm soruları çalıştın. Deneme sınavlarına devam et.',
  mock: 'Tam sözlü deneme', mockB: 'Ek sorularla 15 dakika. Sonuç en sonda.', free: 'İlk deneme sınavın', freeB: '5 soru, her birinden sonra yardım', freeTag: 'Ücretsiz', begin: 'Başla',
  topics: 'Konuya göre çalış', practised: '{b} sorudan {a} tanesi çalışıldı', last: 'Son sözlü deneme', none: 'Henüz deneme yok',
  q: 'Soru {a} / {b}', fu: 'Ek soru', listen: 'Dinle', show: 'Çeviriyi göster', hide: 'Çeviriyi gizle',
  speak: 'Dokun ve Almanca cevapla', stop: 'Dinliyoruz. Durdurmak için dokun', type: 'Almanca cevabın', check: 'Cevabımı kontrol et', submit: 'Sonraki soru', idk: 'Bilmiyorum', checking: 'Kontrol ediliyor…',
  noMic: 'Mikrofon kapalı. iPhone ayarlarından aç ya da cevabını yaz.', openSettings: 'Ayarları aç', micFail: 'Sesli giriş çalışmadı. Tekrar dene ya da cevabını yaz.', empty: 'Önce birkaç kelime söyle veya yaz.',
  pts: 'ana noktaya değindin', said: 'Bunu söyledin', miss: 'Bunu ekle', model: 'Güçlü bir cevap', tip: 'İpucu', law: 'Yasa', nextQ: 'Sonraki soru', result: 'Sonucumu göster',
  auto: 'Bu kontrol anahtar kelimelere bakar. Başka türlü söylenen doğru bir cevabı kaçırabilir.', ai: 'Yapay zekâ kontrol etti. Hata yapabilir.',
  leave: 'Oturum durdurulsun mu?', leaveB: 'Şimdiye kadarki cevapların sonuç olarak sayılmaz.', stay: 'Devam et', leaveOk: 'Durdur', time: 'Süre doldu. Sonucun burada.',
  pass: '%50 sınırında veya üstünde', fail: 'Şimdilik %50 sınırının altında', yours: 'Cevabın', noAns: 'Cevap yok', again: 'Tekrar çalış', home: 'Ana sayfa', review: 'Cevapların',
  pw: 'Dokuz konunun hepsine hazır gir', p1: '28 sorunun ve 8 ek sorunun tamamı', p2: 'Sınırsız 15 dakikalık sözlü deneme', p3: 'Arapça, Türkçe ve İngilizce yardım', p4: 'Sınav tarihine kadar günlük plan', once: 'Tek ödeme. Abonelik yok.', buy: 'Hepsinin kilidini aç', restore: 'Satın alımı geri yükle', terms: 'Şartlar', privacy: 'Gizlilik', test: 'Test sürümü: ödeme yapmadan açılır.',
  noPrice: 'Fiyat yüklenemedi. İnternet bağlantını kontrol et.', retry: 'Tekrar dene',
  soon: 'Henüz kullanılamıyor', soonB: 'Satın alma, uygulama mağazaya çıkınca açılacak.', failBuy: 'Satın alma tamamlanmadı', tryAgain: 'Lütfen tekrar dene.', restored: 'Satın alımın tekrar etkin.', nothing: 'Satın alım bulunamadı', nothingB: 'Bu Apple hesabında satın alım bulamadık.', price: 'tek ödeme',
  settings: 'Ayarlar', language: 'Dil', examDate: 'Sınav tarihi', change: 'Değiştir', full: 'Tam sürüm', active: 'Açık. Teşekkürler!', inactive: 'Kilitli', see: 'Neler var, gör', aiT: 'Yapay zekâ puanlaması', aiB: 'Daha akıllı bir kontrol için cevaplarının metni sunucumuza ve Anthropic’in yapay zekâsı Claude’a gönderilir. Ses kaydın ve adın gönderilmez.', reset: 'İlerlememi sil', resetB: 'Bu, cevaplarını ve sonuçlarını bu telefondan siler. Satın alımın kalır.', cancel: 'İptal', del: 'Sil', help: 'Destekle iletişim',
  foot: 'Bağımsız bir alıştırma uygulamasıdır. Hiçbir IHK ile bağlantısı yoktur ve hukuki danışmanlık değildir. Bunlar gerçek sınav soruları değil, alıştırma sorularıdır.',
};
const de: T = {
  next: 'Weiter', back: 'Zurück', close: 'Schließen', done: 'Fertig',
  o1: 'Welche Sprache hilft dir am meisten?', o1b: 'Die Prüfung ist auf Deutsch. Erklärungen kommen in dieser Sprache.',
  o2: 'Wann ist deine mündliche Prüfung?', o2b: 'Wir zählen die Tage mit dir. Du kannst das später ändern.', noDate: 'Ich habe noch keinen Termin', day: 'Tag', month: 'Monat', year: 'Jahr', badDate: 'Wähle ein Datum ab heute.',
  o3: 'Antworte laut, wie in der Prüfung', o3a: 'Der Prüfer fragt dich auf Deutsch.', o3b: 'Du antwortest mündlich. Tippen geht auch.', o3c: 'Du siehst, was du genannt hast und was fehlt.', start: 'Zur ersten Frage',
  daysLeft: 'Tage bis zur Prüfung', today: 'Heute ist deine Prüfung. Viel Erfolg!', setDate: 'Prüfungstermin eintragen', past: 'Wie lief es? Trag einen neuen Termin ein, um weiter zu üben.', plan: 'Neue Fragen pro Tag, damit du rechtzeitig fertig wirst: {n}', planDone: 'Du hast alle Fragen geübt. Mach weiter mit Probeprüfungen.',
  mock: 'Komplette mündliche Probe', mockB: '15 Minuten mit Nachfragen. Ergebnis am Ende.', free: 'Deine erste Übungsprüfung', freeB: '5 Fragen, mit Hilfe nach jeder Antwort', freeTag: 'Kostenlos', begin: 'Starten',
  topics: 'Nach Thema üben', practised: '{a} von {b} geübt', last: 'Letzte Probe', none: 'Noch keine Probe',
  q: 'Frage {a} von {b}', fu: 'Nachfrage', listen: 'Anhören', show: 'Übersetzung zeigen', hide: 'Übersetzung verbergen',
  speak: 'Tippen und auf Deutsch antworten', stop: 'Wir hören zu. Tippen zum Stoppen', type: 'Deine Antwort auf Deutsch', check: 'Antwort prüfen', submit: 'Nächste Frage', idk: 'Weiß ich nicht', checking: 'Wird geprüft…',
  noMic: 'Das Mikrofon ist aus. Schalte es in den iPhone-Einstellungen ein oder schreib deine Antwort.', openSettings: 'Einstellungen öffnen', micFail: 'Die Spracheingabe hat nicht geklappt. Versuch es noch einmal oder schreib.', empty: 'Sag oder schreib zuerst ein paar Wörter.',
  pts: 'Kernpunkte genannt', said: 'Das hast du gesagt', miss: 'Das fehlt noch', model: 'Eine starke Antwort', tip: 'Tipp', law: 'Gesetz', nextQ: 'Nächste Frage', result: 'Mein Ergebnis',
  auto: 'Geprüft wird auf Schlüsselwörter. Eine richtige Antwort in anderen Worten kann übersehen werden.', ai: 'Von KI geprüft. Sie kann Fehler machen.',
  leave: 'Übung beenden?', leaveB: 'Deine bisherigen Antworten zählen dann nicht als Ergebnis.', stay: 'Weitermachen', leaveOk: 'Beenden', time: 'Die Zeit ist um. Hier ist dein Ergebnis.',
  pass: 'Auf oder über der 50-%-Grenze', fail: 'Noch unter der 50-%-Grenze', yours: 'Deine Antwort', noAns: 'Keine Antwort', again: 'Noch einmal üben', home: 'Start', review: 'Deine Antworten',
  pw: 'Geh vorbereitet in alle neun Sachgebiete', p1: 'Alle 28 Fragen und 8 Nachfragen', p2: 'Unbegrenzt 15-Minuten-Proben', p3: 'Hilfe auf Arabisch, Türkisch und Englisch', p4: 'Tagesplan bis zu deinem Termin', once: 'Einmal zahlen. Kein Abo.', buy: 'Alles freischalten', restore: 'Kauf wiederherstellen', terms: 'Bedingungen', privacy: 'Datenschutz', test: 'Testversion: wird ohne Zahlung freigeschaltet.',
  noPrice: 'Der Preis wurde nicht geladen. Prüfe deine Internetverbindung.', retry: 'Noch einmal versuchen',
  soon: 'Noch nicht verfügbar', soonB: 'Käufe gehen, sobald die App im Store ist.', failBuy: 'Der Kauf hat nicht geklappt', tryAgain: 'Bitte versuch es noch einmal.', restored: 'Dein Kauf ist wieder aktiv.', nothing: 'Kein Kauf gefunden', nothingB: 'Auf diesem Apple-Account wurde kein Kauf gefunden.', price: 'einmalige Zahlung',
  settings: 'Einstellungen', language: 'Sprache', examDate: 'Prüfungstermin', change: 'Ändern', full: 'Kompletter Trainer', active: 'Freigeschaltet. Danke!', inactive: 'Nicht freigeschaltet', see: 'Was ist enthalten?', aiT: 'KI-Bewertung', aiB: 'Sendet den Text deiner Antworten an unseren Server und an Claude, eine KI von Anthropic, für eine klügere Prüfung. Deine Stimmaufnahme und dein Name werden nicht gesendet.', reset: 'Fortschritt löschen', resetB: 'Das löscht Antworten und Ergebnisse auf diesem Handy. Dein Kauf bleibt.', cancel: 'Abbrechen', del: 'Löschen', help: 'Support kontaktieren',
  foot: 'Eine unabhängige Übungs-App. Keine Verbindung zu einer IHK und keine Rechtsberatung. Das sind Übungsfragen, nicht die echten Prüfungsfragen.',
};
const ALL: Record<Lang, T> = { en, ar, tr, de };
export const LANGS: { id: Lang; name: string }[] = [{ id: 'ar', name: 'العربية' }, { id: 'tr', name: 'Türkçe' }, { id: 'en', name: 'English' }, { id: 'de', name: 'Deutsch' }];
export const strings = (l: Lang) => ALL[l];
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w)\}/g, (_, k) => String(v[k]));
export function useT() {
  const { lang } = useStore();
  return { t: ALL[lang], lang, rtl: lang === 'ar' };
}

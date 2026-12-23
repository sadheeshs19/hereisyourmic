// The question bank. German is what the examiner says and what the learner must answer.
// Written for this app from the public law texts; these are not real IHK questions.
// Point = [key point in German, pattern that counts as covered, help in en, ar, tr]
// NOTE: have a §34a trainer review every item before the app goes on sale.
export type Lang = 'en' | 'ar' | 'tr' | 'de';
export type Point = [string, RegExp, string, string, string];
export type Topic = 'ord' | 'gew' | 'dat' | 'bgb' | 'stg' | 'waf' | 'uvv' | 'men' | 'tec';
export type Question = { id: string; t: Topic; free?: boolean; after?: string; law?: string; q: string; en: string; ar: string; tr: string; m: string; p: Point[] };

const POL = /polizei|110/i;
const NO = /\bnein\b|darf (ich )?(das )?nicht|nicht erlaubt|verboten|auf keinen fall/i;
const TEAM = /kolleg|polizei|110|verstärkung|hilfe/i;

export const TOPICS: { id: Topic; de: string; en: string; ar: string; tr: string }[] = [
  { id: 'ord', de: 'Öffentliche Sicherheit und Ordnung', en: 'Public safety and order', ar: 'الأمن والنظام العام', tr: 'Kamu güvenliği ve düzeni' },
  { id: 'gew', de: 'Gewerberecht', en: 'Trade law', ar: 'قانون المهن والأعمال', tr: 'Ticaret ve işyeri hukuku' },
  { id: 'dat', de: 'Datenschutz', en: 'Data protection', ar: 'حماية البيانات', tr: 'Veri koruma' },
  { id: 'bgb', de: 'Bürgerliches Recht', en: 'Civil law', ar: 'القانون المدني', tr: 'Medeni hukuk' },
  { id: 'stg', de: 'Strafrecht', en: 'Criminal law', ar: 'القانون الجنائي', tr: 'Ceza hukuku' },
  { id: 'waf', de: 'Umgang mit Waffen', en: 'Dealing with weapons', ar: 'التعامل مع الأسلحة', tr: 'Silahlarla ilgili kurallar' },
  { id: 'uvv', de: 'Unfallverhütung', en: 'Accident prevention', ar: 'الوقاية من الحوادث', tr: 'Kaza önleme' },
  { id: 'men', de: 'Umgang mit Menschen', en: 'Dealing with people', ar: 'التعامل مع الناس', tr: 'İnsanlarla iletişim' },
  { id: 'tec', de: 'Sicherheitstechnik', en: 'Security technology', ar: 'تقنيات الأمن', tr: 'Güvenlik teknolojisi' },
];

export const QUESTIONS: Question[] = [
  // Öffentliche Sicherheit und Ordnung
  { id: 'tasche', t: 'ord', free: true, q: 'Dürfen Sie die Tasche eines Besuchers gegen seinen Willen durchsuchen?', en: 'May you search a visitor’s bag against their will?', ar: 'هل يحق لك تفتيش حقيبة زائر رغمًا عنه؟', tr: 'Bir ziyaretçinin çantasını isteği dışında arayabilir misin?',
    m: 'Nein, grundsätzlich nicht. Ich darf nur mit Einwilligung in die Tasche schauen. Lehnt der Besucher ab, kann ich ihm im Rahmen des Hausrechts den Eintritt verweigern. Bei Verdacht auf eine Straftat rufe ich die Polizei.',
    p: [
      ['Nein, grundsätzlich nicht.', /nein|darf (ich )?(das )?nicht|nicht erlaubt|grundsätzlich nicht/i, 'No, as a rule you may not.', 'لا، من حيث المبدأ لا يحق لك ذلك.', 'Hayır, kural olarak arayamazsın.'],
      ['Nur mit Einwilligung.', /einwillig|zustimm|erlaubnis|einverstanden|freiwillig|erlaubt er/i, 'Only if the visitor agrees.', 'فقط إذا وافق الزائر.', 'Yalnızca ziyaretçi kabul ederse.'],
      ['Ich kann den Eintritt verweigern.', /eintritt|zutritt|einlass|hausrecht|nicht rein/i, 'You can refuse entry.', 'يمكنك رفض الدخول.', 'Girişi reddedebilirsin.'],
      ['Bei Verdacht rufe ich die Polizei.', POL, 'Call the police if you suspect a crime.', 'اتصل بالشرطة عند الاشتباه بجريمة.', 'Suç şüphesi varsa polisi ara.'],
    ] },
  { id: 'rechte', t: 'ord', q: 'Haben Sie als Sicherheitsmitarbeiter mehr Rechte als andere Bürger?', en: 'As a security guard, do you have more rights than other citizens?', ar: 'هل لديك كموظف أمن حقوق أكثر من المواطنين الآخرين؟', tr: 'Güvenlik görevlisi olarak diğer vatandaşlardan daha fazla hakkın var mı?',
    m: 'Nein. Ich habe keine polizeilichen Befugnisse. Das Gewaltmonopol liegt beim Staat. Ich habe die Jedermannsrechte, zum Beispiel Notwehr und vorläufige Festnahme, und Rechte, die mir der Auftraggeber überträgt, zum Beispiel das Hausrecht.',
    p: [
      ['Ich habe keine polizeilichen Befugnisse.', /kein\w* (polizei|hoheit|befugnis|besonder|sonder|mehr)|polizeilich|hoheitlich|nicht (die |wie die )?polizei|gewaltmonopol/i, 'You have no police powers.', 'ليست لديك صلاحيات الشرطة.', 'Polis yetkin yoktur.'],
      ['Ich habe die Jedermannsrechte.', /jedermann|notwehr|festnahme|festnehmen|wie jeder/i, 'You have the rights everyone has, such as self-defence.', 'لديك الحقوق التي يملكها الجميع، مثل الدفاع عن النفس.', 'Herkesin sahip olduğu haklara sahipsin, örneğin meşru müdafaa.'],
      ['Der Auftraggeber kann mir Rechte übertragen.', /übertrag|auftraggeber|hausrecht|kunde|betreiber/i, 'The client can pass rights on to you, such as the right to decide who enters.', 'يمكن للعميل أن ينقل إليك بعض الحقوق، مثل حق تقرير من يدخل.', 'Müşteri sana bazı haklarını devredebilir, örneğin kimin gireceğine karar verme hakkı.'],
    ] },
  { id: 'verh', t: 'ord', after: 'rechte', q: 'Was bedeutet: Ihr Handeln muss verhältnismäßig sein?', en: 'What does it mean that your actions must be proportionate?', ar: 'ماذا يعني أن يكون تصرفك متناسبًا مع الموقف؟', tr: 'Davranışının orantılı olması ne demektir?',
    m: 'Mein Handeln muss geeignet, erforderlich und angemessen sein. Ich wähle immer das mildeste Mittel, das wirkt.',
    p: [
      ['Es muss geeignet sein.', /geeignet|wirkt|hilft|funktioniert/i, 'It must be able to solve the problem.', 'يجب أن يكون قادرًا على حل المشكلة.', 'Sorunu çözmeye uygun olmalıdır.'],
      ['Ich nehme das mildeste Mittel.', /mild|erforderlich|notwendig/i, 'Use the gentlest means that works.', 'استخدم أخف وسيلة فعالة.', 'İşe yarayan en hafif yolu seç.'],
      ['Es muss angemessen sein.', /angemessen|nicht übertr|nicht zu (viel|stark|hart)/i, 'It must be reasonable for the situation.', 'يجب أن يكون معقولًا بالنسبة للموقف.', 'Duruma göre makul olmalıdır.'],
    ] },
  { id: 'sicherheit', t: 'ord', q: 'Was ist der Unterschied zwischen öffentlicher Sicherheit und öffentlicher Ordnung?', en: 'What is the difference between public safety and public order?', ar: 'ما الفرق بين الأمن العام والنظام العام؟', tr: 'Kamu güvenliği ile kamu düzeni arasındaki fark nedir?',
    m: 'Öffentliche Sicherheit schützt die Gesetze, die Rechte jedes Einzelnen wie Leben, Gesundheit und Eigentum, und den Staat. Öffentliche Ordnung sind die ungeschriebenen Regeln für ein gutes Zusammenleben.',
    p: [
      ['Sicherheit schützt die Gesetze und den Staat.', /gesetz|rechtsordnung|staat/i, 'Safety protects the law and the state.', 'الأمن العام يحمي القوانين والدولة.', 'Güvenlik, yasaları ve devleti korur.'],
      ['Sicherheit schützt Leben, Gesundheit und Eigentum.', /leben|gesundheit|eigentum|einzeln|freiheit/i, 'It protects each person’s life, health and property.', 'يحمي حياة كل فرد وصحته وممتلكاته.', 'Her kişinin hayatını, sağlığını ve malını korur.'],
      ['Ordnung sind ungeschriebene Regeln.', /ungeschrieben|nicht geschrieben|zusammenleben|sitte|anstand/i, 'Order means the unwritten rules of living together.', 'النظام العام هو القواعد غير المكتوبة للعيش المشترك.', 'Düzen, birlikte yaşamanın yazılı olmayan kurallarıdır.'],
    ] },
  // Gewerberecht
  { id: 'ausweis', t: 'gew', law: '§ 18 BewachV', q: 'Welche Ausweise müssen Sie im Dienst dabeihaben?', en: 'Which identity documents must you carry on duty?', ar: 'ما الوثائق التي يجب أن تحملها أثناء الخدمة؟', tr: 'Görevdeyken hangi kimlikleri yanında taşımalısın?',
    m: 'Ich trage meinen Dienstausweis vom Arbeitgeber und meinen Personalausweis oder Pass bei mir. Auf Verlangen zeige ich beide den zuständigen Behörden, zum Beispiel der Polizei oder dem Ordnungsamt.',
    p: [
      ['Den Dienstausweis vom Arbeitgeber.', /dienstausweis|firmenausweis|bewacherausweis|ausweis (vom|von) (arbeitgeber|firma|chef)/i, 'The company pass from your employer.', 'بطاقة الخدمة من صاحب العمل.', 'İşverenin verdiği görev kartı.'],
      ['Den Personalausweis oder Pass.', /personalausweis|\bpass\b|reisepass|aufenthalt/i, 'Your official identity document.', 'وثيقة هويتك الرسمية.', 'Resmî kimlik belgen.'],
      ['Ich zeige sie den Behörden auf Verlangen.', /behörde|polizei|ordnungsamt|verlangen|zeige|vorzeig/i, 'Show them to the authorities when asked.', 'أظهرها للسلطات عند الطلب.', 'İstendiğinde yetkililere gösterirsin.'],
    ] },
  { id: 'dienst', t: 'gew', law: '§ 17 BewachV', q: 'Was steht in einer Dienstanweisung?', en: 'What do your written service instructions contain?', ar: 'ماذا تتضمن تعليمات الخدمة المكتوبة؟', tr: 'Yazılı görev talimatında neler yer alır?',
    m: 'Die Dienstanweisung regelt schriftlich, wie ich meinen Wachdienst mache. Darin steht, dass ich keine Polizeibefugnisse habe. Und darin steht, dass ich Waffen nur mit Zustimmung des Arbeitgebers tragen darf und jeden Gebrauch sofort melden muss.',
    p: [
      ['Sie regelt meine Aufgaben schriftlich.', /aufgabe|regel|schriftlich|pflicht|wachdienst/i, 'It sets out your duties in writing.', 'تحدد واجباتك كتابيًا.', 'Görevlerini yazılı olarak belirler.'],
      ['Ich habe keine Polizeibefugnisse.', /polizei|befugnis/i, 'It says you have no police powers.', 'تنص على أنك لا تملك صلاحيات الشرطة.', 'Polis yetkin olmadığını belirtir.'],
      ['Waffen nur mit Zustimmung des Arbeitgebers.', /waffe|spray|reizstoff/i, 'It says weapons need your employer’s consent.', 'تنص على أن حمل السلاح يحتاج موافقة صاحب العمل.', 'Silah için işverenin onayı gerektiğini belirtir.'],
    ] },
  { id: 'dienst2', t: 'gew', after: 'dienst', law: '§ 17 BewachV', q: 'Wann bekommen Sie die Dienstanweisung?', en: 'When do you receive the service instructions?', ar: 'متى تستلم تعليمات الخدمة؟', tr: 'Görev talimatını ne zaman alırsın?',
    m: 'Vor dem ersten Dienst. Der Arbeitgeber gibt mir eine Kopie, und ich bestätige den Empfang mit meiner Unterschrift.',
    p: [
      ['Vor dem ersten Dienst.', /vor (dem|der|meinem|beginn)|bevor|am anfang/i, 'Before your first shift.', 'قبل أول مناوبة لك.', 'İlk görevinden önce.'],
      ['Ich unterschreibe dafür.', /unterschr|quittier|bestätig/i, 'You sign to confirm you received it.', 'توقّع لتأكيد استلامها.', 'Aldığını imzanla onaylarsın.'],
    ] },
  { id: 'pflicht', t: 'gew', law: '§ 34a Abs. 1a GewO', q: 'Für welche Tätigkeiten brauchen Sie die Sachkundeprüfung? Nennen Sie Beispiele.', en: 'Which jobs require this exam? Give examples.', ar: 'ما الأعمال التي تتطلب هذا الامتحان؟ اذكر أمثلة.', tr: 'Hangi işler için bu sınav gerekir? Örnek ver.',
    m: 'Zum Beispiel für Kontrollgänge im öffentlichen Raum, als Citystreife. Auch als Ladendetektiv zum Schutz vor Ladendieben und als Türsteher am Einlass einer Diskothek.',
    p: [
      ['Kontrollgänge im öffentlichen Raum.', /kontrollg|streife|öffentlich/i, 'Patrols in public places.', 'الدوريات في الأماكن العامة.', 'Halka açık yerlerde devriye.'],
      ['Schutz vor Ladendieben.', /laden|detektiv|dieb/i, 'Store detective work.', 'العمل كمحقق في المتاجر.', 'Mağaza dedektifliği.'],
      ['Einlass in Diskotheken.', /türsteher|disko|disco|club|einlass/i, 'Door work at nightclubs.', 'العمل على أبواب النوادي الليلية.', 'Gece kulübü kapı görevlisi.'],
    ] },
  // Datenschutz
  { id: 'daten', t: 'dat', q: 'Was sind personenbezogene Daten? Nennen Sie Beispiele.', en: 'What is personal data? Give examples.', ar: 'ما هي البيانات الشخصية؟ اذكر أمثلة.', tr: 'Kişisel veri nedir? Örnek ver.',
    m: 'Das sind alle Informationen, mit denen man eine Person erkennen kann. Beispiele sind Name, Adresse, Geburtsdatum, Foto oder Autokennzeichen.',
    p: [
      ['Informationen über eine bestimmte Person.', /person|erkennen|identifizier|information/i, 'Information that can identify a person.', 'معلومات يمكن بها التعرف على شخص.', 'Bir kişiyi tanımlayabilen bilgiler.'],
      ['Zum Beispiel Name und Adresse.', /\bname|adresse|anschrift|geburt|telefon/i, 'For example a name or an address.', 'مثل الاسم أو العنوان.', 'Örneğin ad ya da adres.'],
      ['Auch Foto oder Kennzeichen.', /foto|bild|video|kennzeichen/i, 'Photos and number plates count too.', 'الصور ولوحات السيارات أيضًا.', 'Fotoğraf ve plaka da buna girer.'],
    ] },
  { id: 'video', t: 'dat', q: 'Worauf müssen Sie bei einer Videoüberwachung achten?', en: 'What must you pay attention to with video surveillance?', ar: 'ما الذي يجب مراعاته عند المراقبة بالفيديو؟', tr: 'Kamera ile izlemede nelere dikkat etmelisin?',
    m: 'Es muss ein Schild geben, das auf die Kamera hinweist. Die Überwachung braucht einen klaren Zweck, zum Beispiel Schutz vor Diebstahl. Die Aufnahmen müssen gelöscht werden, wenn man sie nicht mehr braucht. Toiletten und Umkleiden sind tabu.',
    p: [
      ['Ein Schild muss darauf hinweisen.', /schild|hinweis|hinweisen|sichtbar|erkennbar/i, 'A sign must tell people about it.', 'يجب وجود لافتة تنبّه الناس.', 'İnsanları uyaran bir levha olmalı.'],
      ['Es braucht einen klaren Zweck.', /zweck|grund|schutz|berechtigt/i, 'There must be a clear reason.', 'يجب أن يكون هناك غرض واضح.', 'Açık bir amacı olmalı.'],
      ['Aufnahmen werden wieder gelöscht.', /lösch|gelöscht|speicher/i, 'Recordings must be deleted when no longer needed.', 'يجب حذف التسجيلات عند انتهاء الحاجة إليها.', 'Kayıtlar gerek kalmayınca silinmeli.'],
    ] },
  { id: 'video2', t: 'dat', after: 'video', q: 'Dürfen Sie eine lustige Aufnahme an einen Freund schicken?', en: 'May you send a funny recording to a friend?', ar: 'هل يحق لك إرسال تسجيل مضحك إلى صديق؟', tr: 'Komik bir kaydı arkadaşına gönderebilir misin?',
    m: 'Nein, das ist verboten. Es verletzt den Datenschutz und meine Pflicht zur Verschwiegenheit.',
    p: [
      ['Nein.', NO, 'No.', 'لا.', 'Hayır.'],
      ['Das verletzt Datenschutz und Schweigepflicht.', /datenschutz|verschwieg|schweige|persönlichkeitsrecht/i, 'It breaks data protection and your duty of confidentiality.', 'هذا يخالف حماية البيانات وواجب السرية.', 'Veri korumayı ve gizlilik yükümlülüğünü ihlal eder.'],
    ] },
  { id: 'telefon', t: 'dat', q: 'Ein Unbekannter fragt am Telefon, wann der Chef nach Hause geht. Was sagen Sie?', en: 'A stranger asks on the phone when the boss goes home. What do you say?', ar: 'يسألك شخص مجهول عبر الهاتف متى يعود المدير إلى بيته. ماذا تقول؟', tr: 'Tanımadığın biri telefonda müdürün eve ne zaman gittiğini soruyor. Ne dersin?',
    m: 'Ich gebe keine Auskunft, denn ich bin zur Verschwiegenheit verpflichtet. Ich bleibe höflich, notiere Name und Telefonnummer und melde den Anruf meinem Vorgesetzten.',
    p: [
      ['Ich gebe keine Auskunft.', /keine (auskunft|information|daten)|sage (ich )?nicht|nicht sagen|nein/i, 'Give no information.', 'لا تعطِ أي معلومات.', 'Bilgi verme.'],
      ['Ich bin zur Verschwiegenheit verpflichtet.', /verschwieg|schweige|datenschutz|vertraulich/i, 'You are bound by confidentiality.', 'أنت ملزم بالسرية.', 'Gizlilik yükümlülüğün var.'],
      ['Ich melde den Anruf.', /melde|vorgesetzt|\bchef|notier|aufschreib/i, 'Note the call and report it.', 'سجّل المكالمة وأبلغ عنها.', 'Aramayı not al ve bildir.'],
    ] },
  // Bürgerliches Recht
  { id: 'haus', t: 'bgb', free: true, law: '§ 123 StGB', q: 'Ein betrunkener Gast soll den Club verlassen, aber er weigert sich. Was tun Sie?', en: 'A drunk guest is told to leave the club but refuses. What do you do?', ar: 'طُلب من ضيف مخمور مغادرة النادي لكنه يرفض. ماذا تفعل؟', tr: 'Sarhoş bir misafirin kulüpten çıkması isteniyor ama reddediyor. Ne yaparsın?',
    m: 'Ich bleibe ruhig und spreche ihn höflich an. Der Betreiber hat das Hausrecht und hat es mir übertragen. Ich fordere den Gast klar auf zu gehen. Bleibt er trotzdem, kann das Hausfriedensbruch nach Paragraf 123 Strafgesetzbuch sein. Ich hole einen Kollegen und rufe wenn nötig die Polizei.',
    p: [
      ['Ich bleibe ruhig und höflich.', /ruhig|höflich|freundlich|deeskal|respekt/i, 'Stay calm and polite.', 'ابقَ هادئًا ومهذبًا.', 'Sakin ve kibar kal.'],
      ['Ich nutze das Hausrecht.', /hausrecht|hausverbot|betreiber|inhaber/i, 'Name the owner’s right to decide who may stay.', 'اذكر حق صاحب المكان في تقرير من يبقى.', 'İşletmecinin kimin kalacağına karar verme hakkını söyle.'],
      ['Bleibt er, kann es Hausfriedensbruch sein.', /hausfriedensbruch|123/i, 'Refusing to leave can be the offence of trespass.', 'رفض المغادرة قد يكون جريمة انتهاك حرمة المكان.', 'Çıkmayı reddetmek, işyeri dokunulmazlığını ihlal suçu olabilir.'],
      ['Ich hole Kollegen oder die Polizei.', TEAM, 'Get a colleague or the police.', 'اطلب المساعدة من زميل أو من الشرطة.', 'Bir iş arkadaşını ya da polisi çağır.'],
    ] },
  { id: 'haus2', t: 'bgb', after: 'haus', q: 'Dürfen Sie den Gast schlagen, damit er geht?', en: 'May you hit the guest to make him leave?', ar: 'هل يحق لك ضرب الضيف لكي يغادر؟', tr: 'Gitmesi için misafire vurabilir misin?',
    m: 'Nein. Schlagen ist Körperverletzung. Nur wenn er mich oder einen anderen angreift, darf ich mich in Notwehr verteidigen.',
    p: [
      ['Nein, das wäre Körperverletzung.', /nein|körperverletzung|darf (ich )?(ihn )?nicht/i, 'No, that would be bodily harm.', 'لا، هذا يُعد إيذاءً جسديًا.', 'Hayır, bu yaralama suçu olur.'],
      ['Nur bei einem Angriff: Notwehr.', /notwehr|angreif|angriff|verteidig/i, 'Force is only allowed to stop an attack.', 'يُسمح بالقوة فقط لصد هجوم.', 'Güç yalnızca bir saldırıyı durdurmak için kullanılabilir.'],
    ] },
  { id: 'besitz', t: 'bgb', law: '§§ 854, 903 BGB', q: 'Was ist der Unterschied zwischen Besitz und Eigentum?', en: 'What is the difference between possession and ownership?', ar: 'ما الفرق بين الحيازة والملكية؟', tr: 'Zilyetlik ile mülkiyet arasındaki fark nedir?',
    m: 'Dem Eigentümer gehört die Sache rechtlich. Der Besitzer hat die Sache tatsächlich bei sich. Beispiel: Der Vermieter ist Eigentümer der Wohnung, der Mieter ist Besitzer.',
    p: [
      ['Dem Eigentümer gehört die Sache.', /gehört|rechtlich/i, 'The owner is the person it legally belongs to.', 'المالك هو من يعود له الشيء قانونيًا.', 'Malik, eşyanın hukuken sahibidir.'],
      ['Der Besitzer hat die Sache tatsächlich.', /tatsächlich|bei sich|in der hand|benutzt|gewalt/i, 'The possessor actually has it.', 'الحائز هو من لديه الشيء فعليًا.', 'Zilyet, eşyayı fiilen elinde tutandır.'],
      ['Beispiel: Vermieter und Mieter.', /miete|vermiet|beispiel|leih/i, 'Example: landlord and tenant.', 'مثال: المؤجر والمستأجر.', 'Örnek: ev sahibi ve kiracı.'],
    ] },
  { id: 'schaden', t: 'bgb', law: '§ 823 BGB', q: 'Sie beschädigen im Dienst aus Unachtsamkeit das Handy eines Gastes. Was sind die Folgen?', en: 'You carelessly damage a guest’s phone on duty. What are the consequences?', ar: 'أتلفت هاتف ضيف أثناء الخدمة بسبب الإهمال. ما العواقب؟', tr: 'Görevdeyken dikkatsizlikle bir misafirin telefonuna zarar verdin. Sonuçları nedir?',
    m: 'Ich habe fahrlässig fremdes Eigentum verletzt. Der Gast kann Schadensersatz nach Paragraf 823 BGB verlangen. Ich melde den Schaden sofort meinem Arbeitgeber, denn die Firma hat eine Haftpflichtversicherung.',
    p: [
      ['Ich habe fahrlässig gehandelt.', /fahrlässig|unachtsam|unvorsichtig|nicht aufgepasst/i, 'You acted negligently.', 'لقد تصرفت بإهمال.', 'İhmalkâr davrandın.'],
      ['Der Gast kann Schadensersatz verlangen.', /schadens?ersatz|ersetzen|bezahlen|823/i, 'The guest can claim compensation.', 'يمكن للضيف المطالبة بتعويض.', 'Misafir tazminat isteyebilir.'],
      ['Ich melde es dem Arbeitgeber.', /melde|arbeitgeber|\bchef|firma|versicherung/i, 'Report it to your employer, who has liability insurance.', 'أبلغ صاحب العمل، فلديه تأمين مسؤولية.', 'İşverene bildir; onun sorumluluk sigortası vardır.'],
    ] },
  // Strafrecht
  { id: 'notwehr', t: 'stg', free: true, law: '§ 32 StGB', q: 'Was ist Notwehr? Erklären Sie es mit eigenen Worten.', en: 'What is self-defence? Explain it in your own words.', ar: 'ما هو الدفاع الشرعي عن النفس؟ اشرحه بكلماتك.', tr: 'Meşru müdafaa nedir? Kendi sözlerinle açıkla.',
    m: 'Notwehr ist die Verteidigung, die erforderlich ist, um einen gegenwärtigen rechtswidrigen Angriff von sich oder einem anderen abzuwenden. Das steht in Paragraf 32 Strafgesetzbuch.',
    p: [
      ['Der Angriff ist gegenwärtig.', /gegenwärtig|gerade|jetzt|moment|unmittelbar/i, 'The attack is happening now or about to happen.', 'الهجوم يحدث الآن أو على وشك الحدوث.', 'Saldırı şu anda oluyor ya da başlamak üzere.'],
      ['Der Angriff ist rechtswidrig.', /rechtswidrig|unrecht|verboten|illegal|nicht erlaubt/i, 'The attack is unlawful.', 'الهجوم غير قانوني.', 'Saldırı hukuka aykırıdır.'],
      ['Die Verteidigung ist erforderlich.', /erforderlich|notwendig|nötig|mildeste/i, 'You use only the defence that is needed.', 'تستخدم فقط الدفاع الضروري.', 'Yalnızca gerekli savunmayı kullanırsın.'],
      ['Ich schütze mich oder einen anderen.', /ander|dritt|kolleg|nothilfe/i, 'You may protect yourself or someone else.', 'يمكنك حماية نفسك أو شخص آخر.', 'Kendini ya da başkasını koruyabilirsin.'],
    ] },
  { id: 'notwehr2', t: 'stg', after: 'notwehr', law: '§ 32 StGB', q: 'Ein Mann hat Sie gestern geschlagen. Dürfen Sie heute zurückschlagen?', en: 'A man hit you yesterday. May you hit back today?', ar: 'ضربك رجل أمس. هل يحق لك أن ترد الضربة اليوم؟', tr: 'Bir adam dün sana vurdu. Bugün karşılık verebilir misin?',
    m: 'Nein. Der Angriff ist vorbei und nicht mehr gegenwärtig. Das wäre Rache und keine Notwehr. Ich kann Anzeige bei der Polizei erstatten.',
    p: [
      ['Nein, der Angriff ist nicht mehr gegenwärtig.', /nein|nicht mehr|vorbei|beendet|rache/i, 'No, the attack is over.', 'لا، لقد انتهى الهجوم.', 'Hayır, saldırı bitti.'],
      ['Ich kann Anzeige erstatten.', /anzeige|polizei|melde/i, 'You can report it to the police.', 'يمكنك تقديم بلاغ للشرطة.', 'Polise şikâyette bulunabilirsin.'],
    ] },
  { id: 'festnahme', t: 'stg', free: true, law: '§ 127 Abs. 1 StPO', q: 'Ein Mann stiehlt im Kaufhaus eine Jacke und rennt zum Ausgang. Dürfen Sie ihn festhalten?', en: 'A man steals a jacket in a department store and runs for the exit. May you hold him?', ar: 'رجل يسرق سترة من متجر ويركض نحو المخرج. هل يحق لك إيقافه؟', tr: 'Bir adam mağazadan ceket çalıp çıkışa koşuyor. Onu tutabilir misin?',
    m: 'Ja. Ich habe ihn auf frischer Tat betroffen und er will flüchten. Dann darf jeder ihn vorläufig festnehmen. Das steht in Paragraf 127 Absatz 1 Strafprozessordnung. Ich bleibe verhältnismäßig und rufe sofort die Polizei.',
    p: [
      ['Ja, jeder darf vorläufig festnehmen.', /127|jeder|jedermann|festnehmen|festnahme/i, 'Yes. Anyone may make this kind of temporary arrest.', 'نعم. يحق لأي شخص القيام بهذا التوقيف المؤقت.', 'Evet. Bu geçici yakalamayı herkes yapabilir.'],
      ['Er ist auf frischer Tat betroffen.', /frisch|gesehen|sehe|beobacht|erwischt|ertappt/i, 'You caught him in the act.', 'ضبطته متلبسًا.', 'Onu suçüstü yakaladın.'],
      ['Er will flüchten, oder ich kenne seine Identität nicht.', /flucht|flücht|flieh|wegl|weg ?renn|abhau|identität|ausweis|personalien/i, 'He is trying to flee, or his identity can’t be established at once.', 'يحاول الهرب، أو لا يمكن التحقق من هويته فورًا.', 'Kaçmaya çalışıyor ya da kimliği hemen belirlenemiyor.'],
      ['Ich rufe sofort die Polizei.', POL, 'You call the police at once.', 'تتصل بالشرطة فورًا.', 'Hemen polisi ararsın.'],
    ] },
  { id: 'raub', t: 'stg', law: '§§ 242, 249 StGB', q: 'Was ist der Unterschied zwischen Diebstahl und Raub?', en: 'What is the difference between theft and robbery?', ar: 'ما الفرق بين السرقة والسلب بالقوة؟', tr: 'Hırsızlık ile yağma arasındaki fark nedir?',
    m: 'Beim Diebstahl nimmt der Täter eine fremde Sache weg, um sie zu behalten. Beim Raub nimmt er sie mit Gewalt gegen eine Person oder mit einer Drohung für Leib oder Leben weg.',
    p: [
      ['Diebstahl: eine fremde Sache wegnehmen.', /weg|nimmt|nehmen|stehlen|stiehlt|fremd/i, 'Theft: taking someone else’s property.', 'السرقة: أخذ شيء يملكه شخص آخر.', 'Hırsızlık: başkasının malını almak.'],
      ['Raub: mit Gewalt gegen eine Person.', /gewalt|schlagen|schlägt/i, 'Robbery: with force against a person.', 'السلب: باستخدام القوة ضد شخص.', 'Yağma: bir kişiye karşı zor kullanarak.'],
      ['Oder mit einer Drohung.', /droh|messer|waffe/i, 'Or with a serious threat.', 'أو بالتهديد الخطير.', 'Ya da ciddi bir tehditle.'],
    ] },
  { id: 'hilfe', t: 'stg', law: '§ 323c StGB', q: 'Eine Person liegt bewusstlos am Eingang. Müssen Sie helfen?', en: 'Someone is lying unconscious at the entrance. Must you help?', ar: 'شخص ملقى فاقد الوعي عند المدخل. هل يجب أن تساعده؟', tr: 'Girişte biri baygın yatıyor. Yardım etmek zorunda mısın?',
    m: 'Ja. Wer bei einem Unglücksfall nicht hilft, obwohl es zumutbar ist, macht sich strafbar. Das ist unterlassene Hilfeleistung nach Paragraf 323c Strafgesetzbuch. Ich rufe die 112 an, leiste Erste Hilfe und bleibe bei der Person.',
    p: [
      ['Ja, sonst ist es unterlassene Hilfeleistung.', /unterlassen|323|strafbar|muss|\bja\b|pflicht/i, 'Yes. Not helping is an offence.', 'نعم. عدم المساعدة جريمة.', 'Evet. Yardım etmemek suçtur.'],
      ['Ich rufe den Notruf 112.', /112|notruf|rettung|krankenwagen|notarzt/i, 'Call the emergency number 112.', 'اتصل برقم الطوارئ 112.', '112 acil hattını ara.'],
      ['Ich leiste Erste Hilfe.', /erste hilfe|ersthelfer|seitenlage|atmung|wiederbeleb/i, 'Give first aid.', 'قدّم الإسعافات الأولية.', 'İlk yardım yap.'],
    ] },
  // Waffen
  { id: 'waffe', t: 'waf', q: 'Dürfen Sie im Dienst einfach eine Schusswaffe tragen?', en: 'May you simply carry a firearm on duty?', ar: 'هل يحق لك حمل سلاح ناري أثناء الخدمة دون شروط؟', tr: 'Görevdeyken öylece ateşli silah taşıyabilir misin?',
    m: 'Nein. Dafür braucht man eine behördliche Erlaubnis nach dem Waffengesetz, zum Beispiel den Waffenschein. Außerdem brauche ich die Zustimmung meines Arbeitgebers. Der Auftrag muss die Waffe wirklich nötig machen.',
    p: [
      ['Nein, ich brauche eine behördliche Erlaubnis.', /waffenschein|erlaubnis|waffengesetz|behörd|genehmigung/i, 'No. You need an official permit.', 'لا. تحتاج إلى تصريح رسمي.', 'Hayır. Resmî izin gerekir.'],
      ['Der Arbeitgeber muss zustimmen.', /arbeitgeber|zustimm|\bchef|firma/i, 'Your employer must agree.', 'يجب أن يوافق صاحب العمل.', 'İşverenin onaylaması gerekir.'],
      ['Der Auftrag muss es nötig machen.', /auftrag|nötig|bedarf|bedürfnis|erforderlich|gefährdet/i, 'The job must really need it.', 'يجب أن تستدعي المهمة ذلك فعلًا.', 'Görevin bunu gerçekten gerektirmesi lazım.'],
    ] },
  { id: 'pistole', t: 'waf', q: 'Sie finden bei einem Rundgang eine Pistole. Was tun Sie?', en: 'You find a pistol on patrol. What do you do?', ar: 'وجدت مسدسًا أثناء جولة تفتيش. ماذا تفعل؟', tr: 'Devriye sırasında bir tabanca buluyorsun. Ne yaparsın?',
    m: 'Ich fasse die Waffe nicht an. Ich sichere den Bereich und halte andere Menschen fern. Dann rufe ich die Polizei, informiere meinen Vorgesetzten und schreibe einen Bericht.',
    p: [
      ['Ich fasse sie nicht an.', /nicht (an|berühr)|nicht anfass|fasse .*nicht|liegen lassen/i, 'Do not touch it.', 'لا تلمسه.', 'Dokunma.'],
      ['Ich sichere den Bereich.', /sicher|absperr|fern|abstand|niemand/i, 'Secure the area and keep people away.', 'أمّن المكان وأبعد الناس.', 'Bölgeyi güvenceye al, insanları uzak tut.'],
      ['Ich rufe die Polizei.', POL, 'Call the police.', 'اتصل بالشرطة.', 'Polisi ara.'],
    ] },
  { id: 'spray', t: 'waf', law: '§§ 17, 20 BewachV', q: 'Sie haben im Dienst Pfefferspray eingesetzt. Was müssen Sie danach tun?', en: 'You used pepper spray on duty. What must you do afterwards?', ar: 'استخدمت رذاذ الفلفل أثناء الخدمة. ماذا يجب أن تفعل بعد ذلك؟', tr: 'Görevde biber gazı kullandın. Sonrasında ne yapmalısın?',
    m: 'Ich leiste Erste Hilfe und rufe wenn nötig den Rettungsdienst. Ich melde den Einsatz unverzüglich der Polizei und meinem Arbeitgeber. Danach schreibe ich einen genauen Bericht.',
    p: [
      ['Ich helfe dem Verletzten.', /hilfe|helfe|rettung|112|arzt|versorg/i, 'Help the injured person.', 'ساعد المصاب.', 'Yaralıya yardım et.'],
      ['Ich melde es sofort der Polizei.', POL, 'Report it to the police at once.', 'أبلغ الشرطة فورًا.', 'Hemen polise bildir.'],
      ['Ich melde es dem Arbeitgeber.', /arbeitgeber|\bchef|vorgesetzt|firma|bericht/i, 'Report it to your employer.', 'أبلغ صاحب العمل.', 'İşverene bildir.'],
    ] },
  // Unfallverhütung
  { id: 'alkohol', t: 'uvv', law: 'DGUV Vorschrift 23', q: 'Dürfen Sie vor dem Dienst oder im Dienst Alkohol trinken?', en: 'May you drink alcohol before or during your shift?', ar: 'هل يحق لك شرب الكحول قبل الخدمة أو أثناءها؟', tr: 'Görevden önce ya da görev sırasında alkol içebilir misin?',
    m: 'Nein. Im Dienst ist Alkohol verboten. Auch in einer angemessenen Zeit vor dem Dienst darf ich nicht trinken, denn ich muss nüchtern anfangen. Sonst gefährde ich mich und andere.',
    p: [
      ['Nein, im Dienst ist Alkohol verboten.', NO, 'No, alcohol is forbidden on duty.', 'لا، الكحول ممنوع أثناء الخدمة.', 'Hayır, görevde alkol yasaktır.'],
      ['Auch vorher nicht: Ich muss nüchtern sein.', /nüchtern|vor dem dienst|vorher|auch davor|stunden/i, 'Not shortly before either. You must start sober.', 'ولا قبل الخدمة بوقت قصير. يجب أن تبدأ وأنت غير متأثر بالكحول.', 'Kısa süre önce de olmaz. Göreve ayık başlamalısın.'],
      ['Sonst gefährde ich mich und andere.', /gefähr|gefahr|unfall|reaktion|konzentr/i, 'Otherwise you endanger yourself and others.', 'وإلا تعرّض نفسك والآخرين للخطر.', 'Yoksa kendini ve başkalarını tehlikeye atarsın.'],
    ] },
  { id: 'alkohol2', t: 'uvv', after: 'alkohol', q: 'Ihr Kollege kommt zum Dienst und riecht nach Alkohol. Was tun Sie?', en: 'Your colleague arrives for work smelling of alcohol. What do you do?', ar: 'وصل زميلك إلى العمل وتفوح منه رائحة الكحول. ماذا تفعل؟', tr: 'İş arkadaşın göreve alkol kokarak geliyor. Ne yaparsın?',
    m: 'Ich spreche ihn ruhig an und informiere sofort den Vorgesetzten. Er darf den Dienst so nicht antreten.',
    p: [
      ['Ich informiere den Vorgesetzten.', /vorgesetzt|\bchef|einsatzleit|melde|inform/i, 'Inform your supervisor.', 'أبلغ المشرف.', 'Amirine haber ver.'],
      ['Er darf so nicht arbeiten.', /nicht (arbeiten|antreten|anfangen)|kein\w* dienst|nach hause|nicht .*(arbeiten|antreten)/i, 'He must not work like that.', 'لا يجوز له العمل بهذه الحالة.', 'Bu hâlde çalışamaz.'],
    ] },
  { id: 'schuhe', t: 'uvv', law: 'DGUV Vorschrift 23', q: 'Welche Ausrüstung brauchen Sie für einen Rundgang in der Nacht?', en: 'What equipment do you need for a night patrol?', ar: 'ما المعدات التي تحتاجها لجولة ليلية؟', tr: 'Gece devriyesi için hangi ekipmana ihtiyacın var?',
    m: 'Ich trage feste Schuhe und passende Kleidung für das Wetter. Ich nehme eine starke Taschenlampe mit. Und ich habe ein Funkgerät oder Telefon, damit ich Hilfe rufen kann.',
    p: [
      ['Feste Schuhe und passende Kleidung.', /schuh|stiefel|kleidung|jacke/i, 'Sturdy shoes and suitable clothing.', 'حذاء متين وملابس مناسبة.', 'Sağlam ayakkabı ve uygun giysi.'],
      ['Eine Taschenlampe.', /lampe|licht/i, 'A torch.', 'مصباح يدوي.', 'El feneri.'],
      ['Funkgerät oder Telefon.', /funk|telefon|handy/i, 'A radio or phone.', 'جهاز لاسلكي أو هاتف.', 'Telsiz ya da telefon.'],
    ] },
  { id: 'mangel', t: 'uvv', q: 'Im Treppenhaus ist das Licht kaputt und eine Stufe ist lose. Was tun Sie?', en: 'The stairwell light is broken and a step is loose. What do you do?', ar: 'إنارة الدرج معطلة وإحدى الدرجات غير ثابتة. ماذا تفعل؟', tr: 'Merdiven boşluğunda ışık bozuk ve bir basamak gevşek. Ne yaparsın?',
    m: 'Ich sichere die Stelle, zum Beispiel mit Absperrband, und warne andere. Ich melde den Mangel sofort dem Vorgesetzten. Dann schreibe ich es in das Wachbuch.',
    p: [
      ['Ich sichere die Stelle und warne andere.', /sicher|absperr|warn/i, 'Secure the spot and warn others.', 'أمّن المكان وحذّر الآخرين.', 'Yeri güvenceye al ve başkalarını uyar.'],
      ['Ich melde den Mangel sofort.', /melde|vorgesetzt|inform|hausmeister|\bchef/i, 'Report the defect at once.', 'أبلغ عن العطل فورًا.', 'Kusuru hemen bildir.'],
      ['Ich schreibe es auf.', /wachbuch|bericht|schreib|dokument|notier/i, 'Write it in the log.', 'سجّله في دفتر المناوبة.', 'Nöbet defterine yaz.'],
    ] },
  // Umgang mit Menschen
  { id: 'deesk', t: 'men', free: true, q: 'Ein Mann schreit Sie an und kommt näher. Wie beruhigen Sie die Situation?', en: 'A man is shouting at you and coming closer. How do you calm things down?', ar: 'رجل يصرخ في وجهك ويقترب منك. كيف تهدّئ الموقف؟', tr: 'Bir adam sana bağırıyor ve yaklaşıyor. Durumu nasıl sakinleştirirsin?',
    m: 'Ich bleibe ruhig und spreche langsam und deutlich. Ich halte Abstand und zeige offene Hände. Ich höre zu, zeige Verständnis und biete eine Lösung an. Wenn es gefährlich wird, hole ich Kollegen oder die Polizei.',
    p: [
      ['Ich spreche ruhig.', /ruhig|leise|langsam|nicht schreien|sachlich/i, 'Speak calmly.', 'تحدث بهدوء.', 'Sakin konuş.'],
      ['Ich halte Abstand.', /abstand|distanz|schritt zurück|zurücktreten/i, 'Keep your distance.', 'حافظ على مسافة.', 'Mesafeni koru.'],
      ['Ich höre zu und zeige Verständnis.', /zuhör|höre|verständnis|verstehe|ernst nehm|frage/i, 'Listen and show understanding.', 'استمع وأظهر التفهم.', 'Dinle ve anlayış göster.'],
      ['Ich hole Hilfe, wenn es gefährlich wird.', TEAM, 'Get help if it becomes dangerous.', 'اطلب المساعدة إذا أصبح الموقف خطيرًا.', 'Tehlikeli olursa yardım çağır.'],
    ] },
  { id: 'deesk2', t: 'men', after: 'deesk', q: 'Jetzt beleidigt er Sie persönlich. Wie reagieren Sie?', en: 'Now he insults you personally. How do you react?', ar: 'الآن يهينك شخصيًا. كيف تتصرف؟', tr: 'Şimdi sana kişisel olarak hakaret ediyor. Nasıl tepki verirsin?',
    m: 'Ich nehme es nicht persönlich und beleidige ihn nicht zurück. Ich bleibe sachlich und setze eine klare Grenze: Bitte hören Sie auf, mich zu beleidigen.',
    p: [
      ['Ich nehme es nicht persönlich.', /nicht persönlich|ruhig|sachlich|nicht zurück|ignorier|profession/i, 'Don’t take it personally or insult him back.', 'لا تأخذ الأمر بشكل شخصي ولا ترد الإهانة.', 'Kişisel alma ve hakaretle karşılık verme.'],
      ['Ich setze eine klare Grenze.', /grenze|hören sie auf|stopp|bitte|aufhören/i, 'Set a clear limit.', 'ضع حدًا واضحًا.', 'Net bir sınır koy.'],
    ] },
  { id: 'sprache', t: 'men', q: 'Ein Besucher versteht kein Deutsch und wird nervös. Wie helfen Sie ihm?', en: 'A visitor doesn’t understand German and is getting nervous. How do you help?', ar: 'زائر لا يفهم الألمانية وبدأ يتوتر. كيف تساعده؟', tr: 'Bir ziyaretçi Almanca anlamıyor ve geriliyor. Ona nasıl yardım edersin?',
    m: 'Ich bleibe freundlich und geduldig. Ich spreche langsam, mit einfachen Wörtern, und benutze Gesten oder Bilder. Wenn das nicht reicht, hole ich einen Kollegen, der seine Sprache spricht, oder nutze eine Übersetzungs-App.',
    p: [
      ['Ich bleibe freundlich und geduldig.', /freundlich|geduld|ruhig|respekt|höflich/i, 'Stay friendly and patient.', 'ابقَ ودودًا وصبورًا.', 'Güler yüzlü ve sabırlı kal.'],
      ['Ich spreche langsam und einfach, mit Gesten.', /langsam|einfach|geste|hände|zeige|bild/i, 'Speak slowly and simply, and use gestures.', 'تحدث ببطء وبساطة واستخدم الإشارات.', 'Yavaş ve basit konuş, el işaretleri kullan.'],
      ['Ich hole jemanden, der übersetzt.', /übersetz|dolmetsch|kolleg|sprache spricht|englisch|\bapp\b/i, 'Find someone or something to translate.', 'ابحث عن شخص أو وسيلة للترجمة.', 'Çeviri yapacak birini ya da bir araç bul.'],
    ] },
  { id: 'gruppe', t: 'men', q: 'Vor dem Einlass drängen viele Menschen nach vorne. Was tun Sie?', en: 'A crowd is pushing forward at the entrance. What do you do?', ar: 'حشد من الناس يتدافع نحو المدخل. ماذا تفعل؟', tr: 'Girişte kalabalık öne doğru itişiyor. Ne yaparsın?',
    m: 'Ich informiere sofort die Einsatzleitung und hole Verstärkung. Ich spreche laut, ruhig und klar zu den Menschen und erkläre, was passiert. Ich halte die Fluchtwege frei und stoppe wenn nötig den Einlass.',
    p: [
      ['Ich hole Verstärkung.', /verstärkung|kolleg|einsatzleit|inform|polizei/i, 'Call for support and tell the event lead.', 'اطلب الدعم وأبلغ قائد العملية.', 'Destek çağır ve ekip amirine haber ver.'],
      ['Ich gebe klare, ruhige Ansagen.', /ansage|klar|ruhig|erklär|laut|durchsage/i, 'Give clear, calm announcements.', 'وجّه تعليمات واضحة وهادئة.', 'Net ve sakin duyurular yap.'],
      ['Ich halte die Fluchtwege frei.', /fluchtweg|notausgang|rettungsweg|frei/i, 'Keep the escape routes clear.', 'أبقِ مخارج الطوارئ خالية.', 'Kaçış yollarını açık tut.'],
    ] },
  // Sicherheitstechnik
  { id: 'mech', t: 'tec', q: 'Was ist der Unterschied zwischen mechanischer und elektronischer Sicherung?', en: 'What is the difference between mechanical and electronic security?', ar: 'ما الفرق بين الحماية الميكانيكية والحماية الإلكترونية؟', tr: 'Mekanik güvenlik ile elektronik güvenlik arasındaki fark nedir?',
    m: 'Mechanische Sicherungen wie Schlösser, Zäune und Gitter halten den Täter auf und kosten ihn Zeit. Elektronische Sicherungen wie Alarmanlagen melden den Einbruch. Am besten kombiniert man beide.',
    p: [
      ['Mechanisch hält den Täter auf.', /schl[oö]ss|zaun|zäune|gitter|tür|hält|halten|verzöger|zeit/i, 'Mechanical security, like locks, slows the intruder down.', 'الحماية الميكانيكية مثل الأقفال تؤخر المتسلل.', 'Kilit gibi mekanik önlemler hırsızı yavaşlatır.'],
      ['Elektronisch meldet den Einbruch.', /melde|alarm|kamera|sensor/i, 'Electronic security, like alarms, reports the break-in.', 'الحماية الإلكترونية مثل الإنذار تبلغ عن الاقتحام.', 'Alarm gibi elektronik önlemler hırsızlığı bildirir.'],
      ['Am besten kombiniert man beide.', /kombin|beide|zusammen/i, 'The two work best together.', 'الأفضل الجمع بينهما.', 'En iyisi ikisini birlikte kullanmaktır.'],
    ] },
  { id: 'alarm', t: 'tec', q: 'In der Nacht löst die Einbruchmeldeanlage aus. Was tun Sie?', en: 'The burglar alarm goes off at night. What do you do?', ar: 'انطلق إنذار السرقة ليلًا. ماذا تفعل؟', tr: 'Gece hırsız alarmı çalıyor. Ne yaparsın?',
    m: 'Ich denke zuerst an meine Eigensicherung. Ich informiere die Leitstelle und bei einem Verdacht auf Einbruch die Polizei. Ich beobachte aus sicherer Entfernung und schreibe danach einen Bericht.',
    p: [
      ['Eigensicherung geht vor.', /eigensicherung|eigene sicherheit|selbst schützen|sicherer? entfernung|vorsicht/i, 'Your own safety comes first.', 'سلامتك أولًا.', 'Önce kendi güvenliğin gelir.'],
      ['Ich informiere Leitstelle und Polizei.', /leitstelle|zentrale|polizei|110/i, 'Inform the control room and the police.', 'أبلغ غرفة التحكم والشرطة.', 'Kontrol merkezine ve polise haber ver.'],
      ['Ich dokumentiere alles.', /bericht|dokument|wachbuch|schreib|notier/i, 'Write a report.', 'اكتب تقريرًا.', 'Rapor yaz.'],
    ] },
  { id: 'alarm2', t: 'tec', after: 'alarm', q: 'Eine Tür ist aufgebrochen. Gehen Sie allein hinein?', en: 'A door has been forced open. Do you go in alone?', ar: 'وجدت بابًا مكسورًا. هل تدخل وحدك؟', tr: 'Bir kapı zorla açılmış. İçeri yalnız girer misin?',
    m: 'Nein. Der Täter kann noch im Gebäude sein. Ich warte in sicherer Entfernung auf die Polizei und zerstöre keine Spuren.',
    p: [
      ['Nein, ich warte auf die Polizei.', /nein|warte|nicht allein|nicht hinein/i, 'No, wait for the police.', 'لا، انتظر الشرطة.', 'Hayır, polisi bekle.'],
      ['Der Täter kann noch da sein.', /täter|gefähr|noch (da|drin|im)|spuren/i, 'The intruder may still be inside, and there may be evidence.', 'قد يكون الجاني في الداخل، وقد تكون هناك أدلة.', 'Fail hâlâ içeride olabilir ve deliller bulunabilir.'],
    ] },
  { id: 'feuer', t: 'tec', q: 'Der Rauchmelder schlägt an und Sie sehen Rauch. Was tun Sie zuerst?', en: 'The smoke detector goes off and you see smoke. What do you do first?', ar: 'انطلق كاشف الدخان وترى دخانًا. ماذا تفعل أولًا؟', tr: 'Duman dedektörü çalıyor ve duman görüyorsun. Önce ne yaparsın?',
    m: 'Ich rufe sofort die Feuerwehr unter 112. Ich warne die Menschen und bringe sie über die Fluchtwege nach draußen, ohne Aufzug. Nur wenn es sicher ist, lösche ich mit einem Feuerlöscher.',
    p: [
      ['Ich rufe die Feuerwehr: 112.', /112|feuerwehr|notruf/i, 'Call the fire service on 112.', 'اتصل بالإطفاء على 112.', '112’den itfaiyeyi ara.'],
      ['Ich bringe die Menschen in Sicherheit.', /menschen|person|evaku|räum|warn|fluchtweg|raus|draußen/i, 'Get people to safety.', 'أوصل الناس إلى مكان آمن.', 'İnsanları güvenli yere çıkar.'],
      ['Ich lösche nur, wenn es sicher ist.', /lösch/i, 'Fight the fire only if it is safe.', 'أطفئ الحريق فقط إذا كان ذلك آمنًا.', 'Yalnızca güvenliyse yangını söndür.'],
    ] },
];

export const byId = (id: string) => QUESTIONS.find(q => q.id === id)!;
export const MAIN = QUESTIONS.filter(q => !q.after);
export const FREE = MAIN.filter(q => q.free);
export const followUp = (id: string) => QUESTIONS.find(q => q.after === id);
export const helpIndex = { en: 2, ar: 3, tr: 4, de: 0 } as const;
export const translation = (o: { en: string; ar: string; tr: string }, l: Lang) => (l === 'de' ? '' : o[l]);

/** On-device check: which key points does the answer cover? */
export const check = (q: Question, answer: string) => q.p.map(p => p[1].test(answer));

const pick = <T,>(a: T[], n: number) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b.slice(0, n);
};
/** The oral exam puts its weight on public order (with trade and data law) and on dealing with people (§ 11 BewachV). */
export function mockExam(): string[] {
  const of = (...t: Topic[]) => MAIN.filter(q => t.includes(q.t));
  const main = [...pick(of('ord', 'gew', 'dat'), 3), ...pick(of('stg', 'bgb'), 1), ...pick(of('waf', 'uvv', 'tec'), 1), ...pick(of('men'), 2)];
  return main.flatMap(q => [q.id, ...(followUp(q.id) ? [followUp(q.id)!.id] : [])]);
}
export const withFollowUps = (qs: Question[]) => qs.flatMap(q => [q.id, ...(followUp(q.id) ? [followUp(q.id)!.id] : [])]);

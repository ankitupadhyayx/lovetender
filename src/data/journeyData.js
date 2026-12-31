export const STATIONS = [
  {
    id: 1,
    path: '/',
    code: '01',
    shortLabel: 'Platform',
    title: 'Shuruaat',
    hindiSub: 'Ek chhota sa safar',
  },
  {
    id: 2,
    path: '/little-things',
    code: '02',
    shortLabel: 'Chhoti Baatein',
    title: 'Chhoti Baatein, Gehre Ehsaas',
    hindiSub: 'Woh details jo yaad reh gayin',
  },
  {
    id: 3,
    path: '/kuch-alfaaz',
    code: '03',
    shortLabel: 'Shayari',
    title: 'Kuch Alfaaz Tumhare Naam',
    hindiSub: 'Alfaaz jo dil se nikle',
  },
  {
    id: 4,
    path: '/jo-keh-nahi-paaya',
    code: '04',
    shortLabel: 'Mera Khat',
    title: 'Jo Kabhi Keh Nahi Paaya',
    hindiSub: 'Ek khat, bina kisi jhijhak ke',
  },
  {
    id: 5,
    path: '/just-one-question',
    code: '05',
    shortLabel: 'Ek Sawaal',
    title: 'Bas Ek Chhota Sa Sawaal',
    hindiSub: 'Shaam ke park mein ek baat',
  },
];

export const AUDIO_TRACKS = [
  {
    id: 'tum-ho-toh',
    title: 'Tum Ho Toh',
    subtitle: 'Shaam ka halka sa mood',
    src: '/audio/tum-ho-toh.mp3',
  },
  {
    id: 'arz-kiya-hai',
    title: 'Arz Kiya Hai',
    subtitle: 'Anuv Jain · Sukoon bhari shaam',
    src: '/audio/arz-kiya-hai.m4a',
  },
  {
    id: 'apna-bana-le',
    title: 'Apna Bana Le',
    subtitle: 'Dil ko chhoone wali dhun',
    src: '/audio/apna-bana-le.m4a',
  },
];

export const OBSERVATIONS = [
  {
    id: 'smile',
    chapter: 'Mulaqat 01',
    title: 'Woh Bina Koshish Wali Muskaan',
    hindiAccent: 'Bilkul khilte hue kamal jaisi',
    body: 'Jab koi baat tumhe achanak se hansa deti hai na, uss muskaan mein ek alag hi sukoon hota hai. Woh kabhi dikhawati nahi lagti — pehle aankhon tak pahunchti hai aur phir ek aam si dopahar ko bhi halka aur pyaara bana deti hai.',
    handNote: 'Tumhe shayad khud nahi pata ki tumhare hasne se aas-paas ka mahaul kitna khoobsurat ho jaata hai.',
    tag: 'Sadgi aur Garmi',
  },
  {
    id: 'details',
    chapter: 'Mulaqat 02',
    title: 'Chhoti Details Jo Tum Khud Nahi Dekhti',
    hindiAccent: 'Ghunghraale baal, aur woh nazar ka teeka',
    body: 'Shaam ki dhoop mein chamakte tumhare ghunghraale baal, woh chhota sa nazar ka teeka, aur baat poori hone se pehle hi sab kuch keh dene wali tumhari aankhein — tumhari sabse pyaari cheezein woh hain jinhe tum kabhi dikhane ki koshish bhi nahi karti.',
    handNote: 'Bina koshish kiye bhi bilkul alag aur khaas.',
    tag: 'Khaas Andaaz',
  },
  {
    id: 'humour',
    chapter: 'Mulaqat 03',
    title: 'Tumhara “Nahi... Nahi... Nahi” Wala Style',
    hindiAccent: 'Thodi si zidd, aur dher saari hasi',
    body: 'Hamari dosti ki sabse mazedaar baat yeh hai ki tum kitni seriously mana karti ho — aur agle hi second ek chhoti si smile tumhe pakda deti hai. Halka sa bhi chhed do toh poori debate shuru ho jaati hai, aur sach kahun toh un debates mein haarne ka bhi apna hi maza hai.',
    handNote: 'Placeholder: Yahan apni koi favourite nok-jhok ya inside joke likh sakte ho.',
    placeholderText: '[Personal Placeholder: Yahan Anshika ki koi specific funny aadat ya tum dono ka koi inside joke daalo]',
    tag: 'Dosti Wali Masti',
  },
  {
    id: 'presence',
    chapter: 'Mulaqat 04',
    title: 'Bina Shor Wala Sukoon',
    hindiAccent: 'Jahan chup rehna bhi ajeeb nahi lagta',
    body: 'Zyadatar logon ke saath khamoshi bharne ki jaldi hoti hai. Par tumhare saath — chahe park ki shaant path par chalna ho ya metro ki khidki se bahar guzarte stations dekhna ho — kuch na bolna bhi bilkul natural aur sukoon bhara lagta hai.',
    handNote: 'Bahut kam log hote hain jinke saath chup rehna bhi itna apna lagta hai.',
    tag: 'Sachcha Rishta',
  },
];

export const POLAROID_CARDS = [
  {
    id: 'metro-bokeh',
    mediaKey: 'railwayBokeh',
    title: 'Shaam Ke Platforms',
    caption: 'Tumhare saath intezaar kabhi lamba nahi laga.',
    backTitle: 'Hamare Metro Safar',
    backNote: 'Ajeeb baat hai na — sabse bheed bhara platform bhi tumse baat karte waqt shaant sa lagta tha.',
    placeholderLabel: 'Metro Route Placeholder',
    placeholderText: '[Placeholder: Yahan koi asli metro line, station ka naam, ya shaam ke safar ki yaad likho]',
    tiltClass: 'md:-rotate-2',
  },
  {
    id: 'park-walk',
    mediaKey: 'parkPathway',
    title: 'Bina Plan Ki Walks',
    caption: 'Ghar jaane se pehle bas ek aur round.',
    backTitle: 'Park Ki Woh Rahein',
    backNote: 'Dheere-dheere chalna, ajeeb-si random baatein karna, aur ghadi na dekhne ka bahaana.',
    placeholderLabel: 'Favourite Park Placeholder',
    placeholderText: '[Placeholder: Yahan us park ka naam likho jahan tum dono aksar walk karte ho]',
    tiltClass: 'md:rotate-1 md:translate-y-4',
  },
  {
    id: 'park-bench',
    mediaKey: 'parkBench',
    title: 'Halki-Phulki Guftagu',
    caption: 'Jahan khamoshi bhi apni si lagti hai.',
    backTitle: 'Chhaon Aur Dhoop',
    backNote: 'Kai baar ek ghanta baat karna das minute jaisa lagta hai — aur chup baithna bhi utna hi aasaan.',
    placeholderLabel: 'Asli Yaad Placeholder',
    placeholderText: '[Placeholder: Yahan kisi asli dopahar ya chai/snack wali chhoti si yaad add karo]',
    tiltClass: 'md:-rotate-1',
  },
  {
    id: 'letters-flowers',
    mediaKey: 'lettersFlowers',
    title: 'Bacha Kar Rakhi Baatein',
    caption: 'Kuch cheezein likhna bolne se aasaan hota hai.',
    backTitle: 'Tumhari Asli Photo Ki Jagah',
    backNote: 'Yeh frame jaan-boojh kar khali rakha hai — sirf tumhari asli muskaan ki photo ke liye, kisi banawati yaad ke liye nahi.',
    placeholderLabel: 'Real Photo Placeholder',
    placeholderText: '[Placeholder: Is image ko Anshika ki asli photo ya tumhari kisi genuine yaad se replace karo]',
    tiltClass: 'md:rotate-2 md:translate-y-4',
  },
];

export const LITTLE_HABIT_TAGS = [
  {
    id: 'lotus-smile',
    pill: 'Khilta Hua Kamal Smile',
    note: 'Woh muskaan jo chhote se shuru hoti hai aur dekhte hi poori shaam ko khoobsurat bana deti hai.',
  },
  {
    id: 'curly-hair',
    pill: 'Ghunghraale Baal',
    note: 'Khaas kar shaam ki halki hawa mein — bina kuch kiye hi itna pyaara lagta hai.',
  },
  {
    id: 'nahi-nahi',
    pill: '“Nahi... Nahi...” Wali Aadat',
    note: 'Thoda sa serious mana karna, thodi si chhupi hui hasi — abhi bhi mera favourite timepass hai tumhe chhedna.',
  },
  {
    id: 'nazar-teeka',
    pill: 'Nazar Ka Teeka',
    note: 'Itni chhoti si cheez hai, par aankh padhte hi bas dekhte reh jaane ka mann karta hai.',
  },
  {
    id: 'real-inside-joke',
    pill: 'Tumhari Khaas Aadat [Edit]',
    note: '[Personal Placeholder: Yahan Anshika ki koi specific funny aadat, catchphrase ya favourite snack likho.]',
  },
];

export const SHAYARI_CATEGORIES = ['Sabhi', 'Dosti', 'Muskaan & Masti', 'Halka Sa Ehsaas', 'Khamoshi'];

export const SHAYARI_CARDS = [
  {
    id: 'dosti-1',
    category: 'Dosti',
    number: 'I',
    title: 'Bina Shor Ki Dosti',
    lines: [
      'Kuch log shor ban kar zindagi mein aate hain,',
      'Aur kuch log kisi shaant shaam ki tarah theher jaate hain;',
      'Tumhare saath baith kar yeh samajh aaya, Anshika,',
      'Ki sabse gehri dosti woh hoti hai jisme alfaaz kam pad jaate hain.',
    ],
    marginNote: 'Un dinon ke liye jab bas tumhare saath chal lena hi kaafi tha.',
  },
  {
    id: 'masti-1',
    category: 'Muskaan & Masti',
    number: 'II',
    title: 'Khidki Waali Seat Aur Tumhari Hasi',
    lines: [
      'Metro ki khidki se bahar dekhti ho, par muskaan chhup jaati nahi,',
      'Baat-baat par "nahi-nahi" kehna, par aankhein sach keh jaati hain kahin;',
      'Main jaan-boojh kar chhoti baaton par tumhe chhed deta hoon,',
      'Kyunki tumhari woh jhoothi narazgi bhi mujhe bahut pyaari lagti hai yaheen.',
    ],
    marginNote: 'Note: Hasi rokne ki woh aadhe second wali koshish kabhi kaam nahi aati.',
  },
  {
    id: 'ehsaas-1',
    category: 'Halka Sa Ehsaas',
    number: 'III',
    title: 'Shaam Ki Roshni Aur Tum',
    lines: [
      'Na koi bada wada, na kisi bheed ka shor chahiye,',
      'Bas shaam ki halki hawa mein tumhari ek baat aur chahiye;',
      'Waqt yun hi tez bhaagta rahe apni raftar se,',
      'Par mujhe tumhare saath thoda sa aur sukoon bhar daur chahiye.',
    ],
    marginNote: 'Bina jaldi ki shaamein aur sachchi wali hasi.',
  },
  {
    id: 'khamoshi-1',
    category: 'Khamoshi',
    number: 'IV',
    title: 'Aakhiri Station Ke Baad',
    lines: [
      'Bheed bhari train mein bhi ek khamoshi saath chalti hai,',
      'Jab koi baat honton tak aakar wahin ruk jaati hai;',
      'Dar lagta hai kahin kehne se yeh halkaapan na badal jaaye,',
      'Par na kehne par bhi toh har shaam adhoori si lag jaati hai.',
    ],
    marginNote: 'Bas yahi wajah hai ki yeh chhoti si website banayi.',
  },
  {
    id: 'dosti-2',
    category: 'Dosti',
    number: 'V',
    title: 'Nazar Ka Teeka',
    lines: [
      'Tum apni sadgi ko itna aam samajhti ho,',
      'Jaise dhoop ko khud ki roshni ka andaaza na ho;',
      'Woh ghunghraale baal, woh ek chhota sa nazar ka teeka,',
      'Aur uspar tumhari hansi — jaise kisi shaayar ka adhoora sher poora ho.',
    ],
    marginNote: 'Ek chhoti si yaad — tum sach mein bahut genuine aur khoobsurat ho.',
  },
  {
    id: 'ehsaas-2',
    category: 'Halka Sa Ehsaas',
    number: 'VI',
    title: 'Waqt Ki Pehchaan',
    lines: [
      'Pehle laga tha shayad tumhe samajhna mushkil hoga,',
      'Par waqt ne dikhaya ki tum kitni saaf aur sachchi ho;',
      'Aaj agar koi poochhe ki sukoon kis cheez ka naam hai,',
      'Toh sach kahun — woh tumhari baaton mein basti ek achhi si aadat ho.',
    ],
    marginNote: 'Shukriya ki waqt ke saath sab itna saaf aur pyaara ho gaya.',
  },
];

export const HARDIK_KAVITA = {
  kicker: 'Hardik Ke Apne Alfaaz',
  title: 'Dil Ki Kavita — Tumhare Naam',
  subtitle: 'Yeh panktiyan seedhe Hardik ke dil se nikli hain, bina kisi badlaav ke.',
  parts: [
    {
      id: 'part-3',
      label: 'Part 3 · Sab Kuch Tumhare Saath',
      lines: [
        'Main hansna tumhare saath chahta hoon,',
        'Main gaana tumhare saath chahta hoon,',
        'Naachna tumhare saath chahta hoon,',
        'Ghoomna tumhare saath chahta hoon...',
      ],
    },
    {
      id: 'part-4',
      label: 'Part 4 · A Lifetime Wish',
      lines: [
        'Shayad is jeevan mein hi nahi,',
        'Aane wale kai jeevanon mein bhi,',
        'Main bas tumhara saath chahta hoon...',
      ],
    },
  ],
  confessionLine: '"Main pyaar karta hoon tumse, Aashi... Shayad bahut zyada!" ❤️',
  attribution: '— Hardik ki apni shayari, sirf tumhare liye',
  buttonLabel: 'One Last Surprise... ✨',
};

export const LETTER_CONTENT = {
  salutation: 'Meri pyaari Anshika (Aashi),',
  dateLabel: 'Sukoon se likha hua · Hardik ki taraf se',
  paragraphs: [
    'Maine sau tareeke soche ki yeh sab tumhe saamne se bol doon. Har baar jab hum kisi park mein baithte ya metro ka intezaar karte, khud se kehta ki shayad aaj seedhe dil ki baat keh dunga. Par har baar woh pal nikal jaata — shayad isliye kyunki jab koi cheez sach mein mayne rakhti hai toh mere alfaaz kam pad jaate hain, aur shayad isliye bhi kyunki main tumhari woh hansi aur comfort kabhi bhaari nahi karna chahta tha.',
    'Sabse pehle ek baat saaf aur seedhe dil se kehni thi: shuruaat mein main tumhe kuch jagah galat samajh baitha tha, aur shayad mere kuch shabd waisa sammaan aur apnapan nahi dikha paaye jo tum deserve karti thi. [Personal Placeholder: Agar chaaho toh yahan uss specific baat ya galti ka zikr short mein kar sakte ho jiske liye maafi maangni hai.] Peechhe mudkar dekhun toh uss baat ke liye main sach mein maafi maangta hoon. Jab maine tumhe asal mein jaana, tab samajh aaya ki tum dil ki kitni saaf, samajhdaar aur sachchi insaan ho.',
    'Dheere-dheere hamari dosti mere din ka sabse achha hissa ban gayi. Kisi bade dikhaave ke liye nahi — bas bina kisi banawat ke ek ghanta saath bitaane ki sadgi ke liye. Jis tarah tum chhoti cheezon par dhyan deti ho, tumhari hasi ki garmi, aur jab suraj pedon ke peechhe dhal raha ho tab tumhare saath chalne ka sukoon.',
    'Un metro safaron aur park ki baaton ke beech kahin na kahin meri parwah aur dosti kuch aur gehra ban gayi. Yeh achanak nahi hua. Dheere-dheere badha — tumhari chhoti baatein yaad rehne mein, tumse milne ke baad din ke halka ho jaane mein, aur tumhari khushi ki itni sacchi parwah hone mein.',
    'Maine yeh sab yahan isliye nahi likha ki tumpar koi pressure daalun ya tumse turant koi jawab maangun. Tumhe poori azaadi, waqt aur sammaan milna chahiye. Bas main ek aur mausam yeh jhooth bolkar nahi guzaarna chahta tha ki yeh ehsaas mere dil mein hain hi nahi.',
  ],
  closingLine: 'Tum jo bhi mehsoos karo, tumse milna aur tumhe jaanna hamesha mere liye bahut khaas rahega.',
  signature: 'Dil se, hamesha — Hardik',
};

export const QUESTION_RESPONSES = [
  {
    id: 'warmth',
    label: 'Mere dil mein bhi kuch halka aur pyaara sa hai — baat karte hain',
    sublabel: 'Koi jaldi nahi, apne hisaab se dheere-dheere samajhte hain',
    closingTitle: 'Toh phir aaraam se, saath chal kar baat karte hain.',
    closingMessage:
      'Tumhari yeh baat mere liye bahut zyada mayne rakhti hai. Jab bhi tumhara mann ho kisi shaant park walk ya ek aur metro ride ka, hum bina kisi jaldi ke bas sachchi aur pyaari si baat kar sakte hain.',
  },
  {
    id: 'time',
    label: 'Mujhe thoda waqt chahiye sochne ke liye, par sach kehna achha laga',
    sublabel: 'Poori shanti aur azaadi ke saath apna waqt lena',
    closingTitle: 'Jitna waqt chahiye, utna lo.',
    closingMessage:
      'Har shabd ko khule dil se padhne ke liye dil se shukriya. Hamare beech kuch bhi ajeeb nahi hoga — bas ab meri taraf se koi baat chhupi nahi hai. Tum poora waqt aur sukoon lo, main hamesha tumhara shukraguzaar rahunga.',
  },
  {
    id: 'friendship',
    label: 'Hamari dosti mere liye bahut keemti hai, aur main sach kehna chahti hoon',
    sublabel: 'Saaf baat aur ek-doosre ke sammaan ke saath',
    closingTitle: 'Tumhari imaandaari mere liye hamesha sabse upar rahegi.',
    closingMessage:
      'Jo sach mein mehsoos hua woh mujhse share karne ke liye shukriya. Kisi par kisi ehsaas ka bojh nahi hota — sirf sach aur izzat zaroori hai, aur tumne woh bahut pyaar se diya. Hamari dosti aur tumhara sammaan hamesha waise hi bana rahega.',
  },
];

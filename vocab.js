/* DoomLearning – Lernstoff Japanisch → Deutsch
   Wort-Decks: "Wort|Lesung (Kana, leer wenn schon Kana)|Romaji|Deutsch|Beispielsatz|Beispiel-Romaji|Beispiel-Deutsch"
   Kana-Decks: "Zeichen:Romaji:Beispielwort:Romaji:Deutsch" */
(() => {
const kana = list => list.map(s => { const [k, r, w, wr, wd] = s.split(':'); return [k, '', r, r, w || '', wr || '', wd || ''].join('|'); });

const hira = kana([
 'あ:a:あめ:ame:Regen','い:i:いぬ:inu:Hund','う:u:うみ:umi:Meer','え:e:えき:eki:Bahnhof','お:o:おちゃ:ocha:Tee',
 'か:ka:かさ:kasa:Regenschirm','き:ki:きのこ:kinoko:Pilz','く:ku:くるま:kuruma:Auto','け:ke:けいたい:keitai:Handy','こ:ko:ことば:kotoba:Wort',
 'さ:sa:さかな:sakana:Fisch','し:shi:しお:shio:Salz','す:su:すし:sushi:Sushi','せ:se:せかい:sekai:Welt','そ:so:そら:sora:Himmel',
 'た:ta:たまご:tamago:Ei','ち:chi:ちず:chizu:Landkarte','つ:tsu:つき:tsuki:Mond','て:te:てがみ:tegami:Brief','と:to:とり:tori:Vogel',
 'な:na:なつ:natsu:Sommer','に:ni:にく:niku:Fleisch','ぬ:nu:ぬいぐるみ:nuigurumi:Kuscheltier','ね:ne:ねこ:neko:Katze','の:no:のり:nori:Seetang',
 'は:ha:はな:hana:Blume','ひ:hi:ひと:hito:Mensch','ふ:fu:ふゆ:fuyu:Winter','へ:he:へや:heya:Zimmer','ほ:ho:ほし:hoshi:Stern',
 'ま:ma:まど:mado:Fenster','み:mi:みず:mizu:Wasser','む:mu:むし:mushi:Insekt','め:me:めがね:megane:Brille','も:mo:もも:momo:Pfirsich',
 'や:ya:やま:yama:Berg','ゆ:yu:ゆき:yuki:Schnee','よ:yo:よる:yoru:Nacht',
 'ら:ra:らいねん:rainen:nächstes Jahr','り:ri:りんご:ringo:Apfel','る:ru:くるま:kuruma:Auto','れ:re:れきし:rekishi:Geschichte','ろ:ro:ろうそく:rōsoku:Kerze',
 'わ:wa:わたし:watashi:ich','を:o (wo):ほんをよむ:hon o yomu:ein Buch lesen (を = Objekt-Partikel)','ん:n:ほん:hon:Buch',
 'が:ga:がっこう:gakkō:Schule','ぎ:gi:ぎんこう:ginkō:Bank','ぐ:gu:かぐ:kagu:Möbel','げ:ge:げんき:genki:munter','ご:go:ごはん:gohan:Reis, Mahlzeit',
 'ざ:za:ざっし:zasshi:Zeitschrift','じ:ji:じかん:jikan:Zeit','ず:zu:ちず:chizu:Landkarte','ぜ:ze:かぜ:kaze:Wind','ぞ:zo:ぞう:zō:Elefant',
 'だ:da:だれ:dare:wer?','ぢ:ji (selten):はなぢ:hanaji:Nasenbluten','づ:zu (selten):つづく:tsuzuku:weitergehen','で:de:でんしゃ:densha:Zug','ど:do:どこ:doko:wo?',
 'ば:ba:ばんごう:bangō:Nummer','び:bi:びょういん:byōin:Krankenhaus','ぶ:bu:ぶた:buta:Schwein','べ:be:べんとう:bentō:Lunchbox','ぼ:bo:ぼうし:bōshi:Hut',
 'ぱ:pa:かんぱい:kanpai:Prost!','ぴ:pi:ぴかぴか:pikapika:glänzend','ぷ:pu:てんぷら:tenpura:Tempura','ぺ:pe:ぺらぺら:perapera:fließend (sprechen)','ぽ:po:さんぽ:sanpo:Spaziergang'
]);

const kata = kana([
 'ア:a:アイス:aisu:Eis','イ:i:イギリス:Igirisu:England','ウ:u:ウイルス:uirusu:Virus','エ:e:エアコン:eakon:Klimaanlage','オ:o:オレンジ:orenji:Orange',
 'カ:ka:カメラ:kamera:Kamera','キ:ki:キス:kisu:Kuss','ク:ku:クラス:kurasu:(Schul-)Klasse','ケ:ke:ケーキ:kēki:Kuchen','コ:ko:コーヒー:kōhī:Kaffee',
 'サ:sa:サッカー:sakkā:Fußball','シ:shi:シャツ:shatsu:Hemd','ス:su:スマホ:sumaho:Smartphone','セ:se:セーター:sētā:Pullover','ソ:so:ソファ:sofa:Sofa',
 'タ:ta:タクシー:takushī:Taxi','チ:chi:チーズ:chīzu:Käse','ツ:tsu:ツアー:tsuā:Tour','テ:te:テレビ:terebi:Fernseher','ト:to:トマト:tomato:Tomate',
 'ナ:na:ナイフ:naifu:Messer','ニ:ni:ニュース:nyūsu:Nachrichten','ヌ:nu:ヌードル:nūdoru:Nudeln','ネ:ne:ネット:netto:Internet','ノ:no:ノート:nōto:Notizheft',
 'ハ:ha:ハンバーガー:hanbāgā:Hamburger','ヒ:hi:ヒーロー:hīrō:Held','フ:fu:フォーク:fōku:Gabel','ヘ:he:ヘリコプター:herikoputā:Hubschrauber','ホ:ho:ホテル:hoteru:Hotel',
 'マ:ma:マンガ:manga:Manga','ミ:mi:ミルク:miruku:Milch','ム:mu:ゲーム:gēmu:Videospiel','メ:me:メール:mēru:E-Mail','モ:mo:メモ:memo:Notiz',
 'ヤ:ya:タイヤ:taiya:Reifen','ユ:yu:ユーチューブ:Yūchūbu:YouTube','ヨ:yo:ヨーグルト:yōguruto:Joghurt',
 'ラ:ra:ラーメン:rāmen:Ramen','リ:ri:リモコン:rimokon:Fernbedienung','ル:ru:ルール:rūru:Regel','レ:re:レストラン:resutoran:Restaurant','ロ:ro:ロボット:robotto:Roboter',
 'ワ:wa:ワイン:wain:Wein','ン:n:パン:pan:Brot',
 'ガ:ga:ガム:gamu:Kaugummi','ギ:gi:ギター:gitā:Gitarre','グ:gu:グラス:gurasu:Glas','ゲ:ge:ゲーム:gēmu:Videospiel','ゴ:go:ゴール:gōru:Tor (Sport)',
 'ザ:za:ピザ:piza:Pizza','ジ:ji:ジュース:jūsu:Saft','ズ:zu:チーズ:chīzu:Käse','ゼ:ze:ゼロ:zero:Null','ゾ:zo:ゾンビ:zonbi:Zombie',
 'ダ:da:ダンス:dansu:Tanz','デ:de:デザート:dezāto:Dessert','ド:do:ドア:doa:Tür',
 'バ:ba:バス:basu:Bus','ビ:bi:ビール:bīru:Bier','ブ:bu:ブログ:burogu:Blog','ベ:be:ベッド:beddo:Bett','ボ:bo:ボール:bōru:Ball',
 'パ:pa:パソコン:pasokon:Computer','ピ:pi:ピアノ:piano:Klavier','プ:pu:プール:pūru:Schwimmbad','ペ:pe:ペン:pen:Stift','ポ:po:ポテト:poteto:Pommes'
]);

const shorts = [
 'すごい||sugoi|toll, krass, unglaublich|これ、すごい！|Kore, sugoi!|Das ist krass!',
 'やばい||yabai|krass, heftig (gut oder schlecht)|このラーメン、やばい！|Kono rāmen, yabai!|Diese Ramen sind der Wahnsinn!',
 'かわいい||kawaii|süß, niedlich|この猫、かわいい！|Kono neko, kawaii!|Diese Katze ist so süß!',
 'おいしい||oishii|lecker|このケーキはおいしいです。|Kono kēki wa oishii desu.|Dieser Kuchen ist lecker.',
 'うまい||umai|lecker; gut gemacht (locker)|うまい！もう一つ！|Umai! Mō hitotsu!|Lecker! Noch eins!',
 'めっちゃ||meccha|mega, total (Slang)|めっちゃおいしい！|Meccha oishii!|Mega lecker!',
 '面白い|おもしろい|omoshiroi|lustig, interessant|この動画は面白い。|Kono dōga wa omoshiroi.|Dieses Video ist lustig.',
 'マジで||maji de|echt jetzt? / im Ernst|マジで？信じられない！|Maji de? Shinjirarenai!|Echt jetzt? Unglaublich!',
 '本当|ほんとう|hontō|wirklich, wahr|本当にありがとう。|Hontō ni arigatō.|Wirklich vielen Dank.',
 'うそ||uso|Lüge; „Kann nicht sein!“|うそでしょ？|Uso desho?|Das kann doch nicht wahr sein?',
 'なにこれ||nani kore|Was ist das denn?!|なにこれ、かわいい！|Nani kore, kawaii!|Was ist das denn? So süß!',
 'なんで||nande|warum? (locker)|なんで？意味わからない！|Nande? Imi wakaranai!|Warum? Das ergibt keinen Sinn!',
 'えっ||e\'|Hä? / Was?! (Überraschung)|えっ、本当？|E\', hontō?|Hä, wirklich?',
 'ちょっと待って|ちょっとまって|chotto matte|warte mal kurz|ちょっと待って、見て！|Chotto matte, mite!|Warte mal, schau!',
 '見て|みて|mite|schau mal!|見て見て！猫がいる！|Mite mite! Neko ga iru!|Schau mal! Da ist eine Katze!',
 'いただきます||itadakimasu|„Guten Appetit“ (vor dem Essen)|では、いただきます！|Dewa, itadakimasu!|Na dann: Guten Appetit!',
 'ごちそうさま||gochisōsama|„Danke für das Essen“ (nach dem Essen)|ごちそうさまでした！|Gochisōsama deshita!|Danke für das Essen!',
 '美味しそう|おいしそう|oishisō|sieht lecker aus|わあ、美味しそう！|Wā, oishisō!|Wow, das sieht lecker aus!',
 '最高|さいこう|saikō|das Beste, mega|今日は最高の日だ！|Kyō wa saikō no hi da!|Heute ist der beste Tag!',
 '神|かみ|kami|Gott; „göttlich“, genial (Slang)|この動画、神！|Kono dōga, kami!|Dieses Video ist genial!',
 'いいね||ii ne|cool! / gefällt mir|いいね！最高！|Ii ne! Saikō!|Cool! Mega!',
 '草|くさ|kusa|„lol“ (Netzslang, wörtlich: Gras)|それは草。|Sore wa kusa.|Das ist zum Lachen. (lol)',
 '推し|おし|oshi|Lieblingsstar, „Fave“|私の推しはこの人です。|Watashi no oshi wa kono hito desu.|Mein Fave ist diese Person.',
 '頑張って|がんばって|ganbatte|Viel Erfolg! / Gib alles!|テスト、頑張って！|Tesuto, ganbatte!|Viel Erfolg beim Test!',
 '大丈夫|だいじょうぶ|daijōbu|in Ordnung, alles okay|大丈夫？|Daijōbu?|Alles okay?',
 '行こう|いこう|ikō|Lass uns gehen!|一緒に行こう！|Issho ni ikō!|Lass uns zusammen gehen!',
 '食べてみた|たべてみた|tabete mita|„Ich hab … probiert“ (typischer Videotitel)|納豆を食べてみた。|Nattō o tabete mita.|Ich habe Natto probiert.',
 '動画|どうが|dōga|Video|今日の動画はこれ！|Kyō no dōga wa kore!|Das heutige Video ist das hier!',
 'チャンネル登録|チャンネルとうろく|channeru tōroku|Kanal abonnieren|チャンネル登録お願いします！|Channeru tōroku onegai shimasu!|Bitte abonniert den Kanal!',
 '次|つぎ|tsugi|nächste(r)|次の動画も見てね！|Tsugi no dōga mo mite ne!|Schau auch das nächste Video!',
 '怖い|こわい|kowai|gruselig; Angst haben|この話、怖い…|Kono hanashi, kowai…|Diese Geschichte ist gruselig …',
 '懐かしい|なつかしい|natsukashii|„Das weckt Erinnerungen!“ (nostalgisch)|この歌、懐かしい！|Kono uta, natsukashii!|Dieses Lied – so nostalgisch!',
 '天才|てんさい|tensai|Genie|君は天才だ！|Kimi wa tensai da!|Du bist ein Genie!',
 '笑う|わらう|warau|lachen|みんな笑っている。|Minna waratte iru.|Alle lachen.',
 '正解|せいかい|seikai|richtige Antwort, „Richtig!“|正解は…これ！|Seikai wa… kore!|Die richtige Antwort ist … das hier!',
 '嬉しい|うれしい|ureshii|froh, glücklich|会えて嬉しい！|Aete ureshii!|Ich freue mich, dich zu sehen!',
 '初めて|はじめて|hajimete|zum ersten Mal|日本は初めてです。|Nihon wa hajimete desu.|Ich bin zum ersten Mal in Japan.',
 '本物|ほんもの|honmono|echt, das Original|これ、本物？|Kore, honmono?|Ist das echt?',
 '待ってました|まってました|matte mashita|„Darauf haben wir gewartet!“|待ってました！新しい動画！|Matte mashita! Atarashii dōga!|Endlich! Ein neues Video!',
 '痛い|いたい|itai|Aua! / tut weh|痛い！足が痛い！|Itai! Ashi ga itai!|Aua! Mein Fuß tut weh!'
];

const phrases = [
 'こんにちは||konnichiwa|Hallo / Guten Tag|みなさん、こんにちは！|Minasan, konnichiwa!|Hallo zusammen!',
 'おはよう||ohayō|Guten Morgen (locker)|おはよう！よく寝た？|Ohayō! Yoku neta?|Guten Morgen! Gut geschlafen?',
 'こんばんは||konbanwa|Guten Abend|こんばんは、元気ですか。|Konbanwa, genki desu ka.|Guten Abend, wie geht es Ihnen?',
 'おやすみ||oyasumi|Gute Nacht|おやすみ、また明日。|Oyasumi, mata ashita.|Gute Nacht, bis morgen.',
 'ありがとう||arigatō|danke|手伝ってくれてありがとう。|Tetsudatte kurete arigatō.|Danke, dass du geholfen hast.',
 'どういたしまして||dō itashimashite|gern geschehen|いいえ、どういたしまして。|Iie, dō itashimashite.|Nicht doch, gern geschehen.',
 'すみません||sumimasen|Entschuldigung (auch: danke)|すみません、駅はどこですか。|Sumimasen, eki wa doko desu ka.|Entschuldigung, wo ist der Bahnhof?',
 'ごめんね||gomen ne|sorry (locker)|遅れてごめんね。|Okurete gomen ne.|Sorry, dass ich zu spät bin.',
 'お願いします|おねがいします|onegai shimasu|bitte (wenn man etwas möchte)|これをお願いします。|Kore o onegai shimasu.|Das hier, bitte.',
 'はじめまして||hajimemashite|Freut mich (beim ersten Treffen)|はじめまして、よろしくお願いします。|Hajimemashite, yoroshiku onegai shimasu.|Freut mich, Sie kennenzulernen.',
 'よろしく||yoroshiku|„Auf gute Zusammenarbeit“ / freut mich|これからよろしく！|Kore kara yoroshiku!|Auf gute Zusammenarbeit!',
 'さようなら||sayōnara|Auf Wiedersehen (eher endgültig)|さようなら、元気でね。|Sayōnara, genki de ne.|Auf Wiedersehen, mach’s gut.',
 'またね||mata ne|bis dann!|じゃあ、またね！|Jā, mata ne!|Na dann, bis später!',
 'お元気ですか|おげんきですか|o-genki desu ka|Wie geht es Ihnen?|先生、お元気ですか。|Sensei, o-genki desu ka.|Wie geht es Ihnen, Herr/Frau Lehrer(in)?',
 'いくらですか||ikura desu ka|Wie viel kostet das?|これはいくらですか。|Kore wa ikura desu ka.|Wie viel kostet das hier?',
 '〜はどこですか||… wa doko desu ka|Wo ist …?|トイレはどこですか。|Toire wa doko desu ka.|Wo ist die Toilette?',
 '〜をください||… o kudasai|… bitte (Geben Sie mir …)|お水をください。|O-mizu o kudasai.|Wasser, bitte.',
 '〜が好きです|〜がすきです|… ga suki desu|Ich mag …|アニメが好きです。|Anime ga suki desu.|Ich mag Anime.',
 '何ですか|なんですか|nan desu ka|Was ist das?|これは何ですか。|Kore wa nan desu ka.|Was ist das?',
 '分かりません|わかりません|wakarimasen|Ich verstehe nicht.|すみません、分かりません。|Sumimasen, wakarimasen.|Entschuldigung, ich verstehe nicht.',
 'もう一度お願いします|もういちどおねがいします|mō ichido onegai shimasu|Noch einmal, bitte.|ゆっくり、もう一度お願いします。|Yukkuri, mō ichido onegai shimasu.|Bitte noch einmal langsam.',
 '英語を話せますか|えいごをはなせますか|Eigo o hanasemasu ka|Sprechen Sie Englisch?|すみません、英語を話せますか。|Sumimasen, Eigo o hanasemasu ka.|Entschuldigung, sprechen Sie Englisch?',
 'おすすめは何ですか|おすすめはなんですか|osusume wa nan desu ka|Was empfehlen Sie?|すみません、おすすめは何ですか。|Sumimasen, osusume wa nan desu ka.|Entschuldigung, was empfehlen Sie?',
 '日本語を勉強しています|にほんごをべんきょうしています|Nihongo o benkyō shite imasu|Ich lerne Japanisch.|毎日、日本語を勉強しています。|Mainichi, Nihongo o benkyō shite imasu.|Ich lerne jeden Tag Japanisch.',
 '大丈夫です|だいじょうぶです|daijōbu desu|Alles gut. / Nein, danke.|袋は大丈夫です。|Fukuro wa daijōbu desu.|Ich brauche keine Tüte, danke.',
 'お疲れ様です|おつかれさまです|otsukaresama desu|„Gute Arbeit“ (Gruß unter Kollegen)|今日もお疲れ様でした！|Kyō mo otsukaresama deshita!|Danke für deinen Einsatz heute!',
 '乾杯|かんぱい|kanpai|Prost!|みんなで乾杯！|Minna de kanpai!|Prost, alle zusammen!'
];

const people = [
 '私|わたし|watashi|ich|私は学生です。|Watashi wa gakusei desu.|Ich bin Student(in).',
 'あなた||anata|du, Sie|あなたの名前は？|Anata no namae wa?|Wie heißt du?',
 '友達|ともだち|tomodachi|Freund(in)|友達と遊ぶ。|Tomodachi to asobu.|Ich hänge mit Freunden ab.',
 '家族|かぞく|kazoku|Familie|家族は四人です。|Kazoku wa yonin desu.|Meine Familie hat vier Personen.',
 '母|はは|haha|(meine) Mutter|母は料理が上手です。|Haha wa ryōri ga jōzu desu.|Meine Mutter kocht gut.',
 '父|ちち|chichi|(mein) Vater|父は会社員です。|Chichi wa kaishain desu.|Mein Vater ist Angestellter.',
 '兄|あに|ani|(mein) älterer Bruder|兄はゲームが好きです。|Ani wa gēmu ga suki desu.|Mein älterer Bruder mag Videospiele.',
 '妹|いもうと|imōto|(meine) jüngere Schwester|妹は猫が大好き。|Imōto wa neko ga daisuki.|Meine jüngere Schwester liebt Katzen.',
 '子供|こども|kodomo|Kind|子供が公園で遊んでいる。|Kodomo ga kōen de asonde iru.|Ein Kind spielt im Park.',
 '先生|せんせい|sensei|Lehrer(in)|先生、質問があります。|Sensei, shitsumon ga arimasu.|Ich habe eine Frage (an die Lehrkraft).',
 '学生|がくせい|gakusei|Student(in), Schüler(in)|彼は大学生です。|Kare wa daigakusei desu.|Er ist Student.',
 '人|ひと|hito|Mensch, Person|あの人は誰？|Ano hito wa dare?|Wer ist die Person da?',
 '名前|なまえ|namae|Name|名前を教えてください。|Namae o oshiete kudasai.|Sag mir bitte deinen Namen.',
 '彼女|かのじょ|kanojo|sie; (feste) Freundin|彼女は歌が上手です。|Kanojo wa uta ga jōzu desu.|Sie singt gut.',
 '彼|かれ|kare|er; (fester) Freund|彼は優しい。|Kare wa yasashii.|Er ist nett.'
];

const food = [
 'ご飯|ごはん|gohan|Reis; Mahlzeit|ご飯を食べましょう。|Gohan o tabemashō.|Lass uns essen.',
 '水|みず|mizu|Wasser|水をください。|Mizu o kudasai.|Wasser, bitte.',
 'お茶|おちゃ|ocha|(grüner) Tee|お茶はいかがですか。|Ocha wa ikaga desu ka.|Möchten Sie Tee?',
 '肉|にく|niku|Fleisch|肉と野菜を買う。|Niku to yasai o kau.|Ich kaufe Fleisch und Gemüse.',
 '魚|さかな|sakana|Fisch|日本人は魚をよく食べる。|Nihonjin wa sakana o yoku taberu.|Japaner essen oft Fisch.',
 '野菜|やさい|yasai|Gemüse|野菜も食べてね。|Yasai mo tabete ne.|Iss auch dein Gemüse, ja?',
 '卵|たまご|tamago|Ei|卵かけご飯が好き。|Tamago-kake-gohan ga suki.|Ich mag Reis mit rohem Ei.',
 'ラーメン||rāmen|Ramen (Nudelsuppe)|ラーメンを食べに行こう！|Rāmen o tabe ni ikō!|Lass uns Ramen essen gehen!',
 '寿司|すし|sushi|Sushi|寿司が大好きです。|Sushi ga daisuki desu.|Ich liebe Sushi.',
 'パン||pan|Brot|朝はパンを食べます。|Asa wa pan o tabemasu.|Morgens esse ich Brot.',
 '果物|くだもの|kudamono|Obst|どの果物が好き？|Dono kudamono ga suki?|Welches Obst magst du?',
 '甘い|あまい|amai|süß (Geschmack)|このケーキは甘い。|Kono kēki wa amai.|Dieser Kuchen ist süß.',
 '辛い|からい|karai|scharf|このカレーは辛い！|Kono karē wa karai!|Dieses Curry ist scharf!',
 '朝ご飯|あさごはん|asagohan|Frühstück|朝ご飯を食べた？|Asagohan o tabeta?|Hast du gefrühstückt?',
 'お腹が空いた|おなかがすいた|onaka ga suita|Ich habe Hunger.|あー、お腹が空いた。|Ā, onaka ga suita.|Ah, ich hab Hunger.'
];

const nature = [
 '猫|ねこ|neko|Katze|猫が寝ている。|Neko ga nete iru.|Die Katze schläft.',
 '犬|いぬ|inu|Hund|犬と散歩する。|Inu to sanpo suru.|Ich gehe mit dem Hund spazieren.',
 '鳥|とり|tori|Vogel|鳥が飛んでいる。|Tori ga tonde iru.|Ein Vogel fliegt.',
 '熊|くま|kuma|Bär|山に熊がいる。|Yama ni kuma ga iru.|In den Bergen gibt es Bären.',
 'うさぎ||usagi|Hase, Kaninchen|うさぎはにんじんが好き。|Usagi wa ninjin ga suki.|Hasen mögen Karotten.',
 '動物|どうぶつ|dōbutsu|Tier|好きな動物は何？|Suki na dōbutsu wa nani?|Was ist dein Lieblingstier?',
 '山|やま|yama|Berg|富士山は日本一高い山です。|Fujisan wa Nihon-ichi takai yama desu.|Der Fuji ist der höchste Berg Japans.',
 '海|うみ|umi|Meer|夏は海に行きたい。|Natsu wa umi ni ikitai.|Im Sommer will ich ans Meer.',
 '花|はな|hana|Blume|きれいな花ですね。|Kirei na hana desu ne.|Was für eine schöne Blume.',
 '桜|さくら|sakura|Kirschblüte|春に桜が咲く。|Haru ni sakura ga saku.|Im Frühling blühen die Kirschbäume.',
 '木|き|ki|Baum|大きい木の下で休む。|Ōkii ki no shita de yasumu.|Ich ruhe mich unter einem großen Baum aus.',
 '雨|あめ|ame|Regen|今日は雨です。|Kyō wa ame desu.|Heute regnet es.',
 '雪|ゆき|yuki|Schnee|雪が降っている。|Yuki ga futte iru.|Es schneit.',
 '空|そら|sora|Himmel|空が青い。|Sora ga aoi.|Der Himmel ist blau.',
 '天気|てんき|tenki|Wetter|いい天気ですね。|Ii tenki desu ne.|Schönes Wetter, oder?'
];

const places = [
 '日本|にほん|Nihon|Japan|日本に行きたい！|Nihon ni ikitai!|Ich will nach Japan!',
 '駅|えき|eki|Bahnhof|駅はどこですか。|Eki wa doko desu ka.|Wo ist der Bahnhof?',
 '電車|でんしゃ|densha|Zug|電車で東京に行く。|Densha de Tōkyō ni iku.|Ich fahre mit dem Zug nach Tokio.',
 '店|みせ|mise|Laden, Geschäft|この店は安い。|Kono mise wa yasui.|Dieser Laden ist günstig.',
 '家|いえ|ie|Haus, Zuhause|家に帰ります。|Ie ni kaerimasu.|Ich gehe nach Hause.',
 '学校|がっこう|gakkō|Schule|学校は八時からです。|Gakkō wa hachiji kara desu.|Die Schule beginnt um acht.',
 '町|まち|machi|Stadt, Viertel|この町は静かです。|Kono machi wa shizuka desu.|Diese Stadt ist ruhig.',
 '道|みち|michi|Weg, Straße|道に迷いました。|Michi ni mayoimashita.|Ich habe mich verlaufen.',
 '部屋|へや|heya|Zimmer|私の部屋は狭い。|Watashi no heya wa semai.|Mein Zimmer ist eng.',
 'お寺|おてら|otera|(buddhistischer) Tempel|京都にはお寺がたくさんある。|Kyōto ni wa otera ga takusan aru.|In Kyoto gibt es viele Tempel.',
 '神社|じんじゃ|jinja|Shintō-Schrein|神社でお参りする。|Jinja de omairi suru.|Ich bete am Schrein.',
 'コンビニ||konbini|24-Stunden-Laden (Convenience Store)|コンビニでおにぎりを買った。|Konbini de onigiri o katta.|Ich habe im Konbini Onigiri gekauft.',
 'トイレ||toire|Toilette|トイレはどこですか。|Toire wa doko desu ka.|Wo ist die Toilette?',
 '旅行|りょこう|ryokō|Reise|来年、日本へ旅行します。|Rainen, Nihon e ryokō shimasu.|Nächstes Jahr reise ich nach Japan.',
 '右|みぎ|migi|rechts|次の角を右に曲がってください。|Tsugi no kado o migi ni magatte kudasai.|Biegen Sie an der nächsten Ecke rechts ab.',
 '左|ひだり|hidari|links|駅は左にあります。|Eki wa hidari ni arimasu.|Der Bahnhof ist links.'
];

const time = [
 '一|いち|ichi|eins|これが一番好き。|Kore ga ichiban suki.|Das mag ich am meisten (Nummer eins).',
 '二|に|ni|zwei|二時に会おう。|Niji ni aō.|Treffen wir uns um zwei.',
 '三|さん|san|drei|三回見た。|Sankai mita.|Ich hab es dreimal gesehen.',
 '四|よん|yon / shi|vier|猫が四匹いる。|Neko ga yonhiki iru.|Da sind vier Katzen.',
 '五|ご|go|fünf|五分待って。|Gofun matte.|Warte fünf Minuten.',
 '十|じゅう|jū|zehn|十時に寝る。|Jūji ni neru.|Ich gehe um zehn ins Bett.',
 '百|ひゃく|hyaku|hundert|百円ショップは便利です。|Hyaku-en shoppu wa benri desu.|Der 100-Yen-Laden ist praktisch.',
 '千|せん|sen|tausend|このラーメンは千円です。|Kono rāmen wa sen-en desu.|Diese Ramen kosten 1000 Yen.',
 '今日|きょう|kyō|heute|今日は暑い。|Kyō wa atsui.|Heute ist es heiß.',
 '明日|あした|ashita|morgen|また明日！|Mata ashita!|Bis morgen!',
 '昨日|きのう|kinō|gestern|昨日、映画を見た。|Kinō, eiga o mita.|Gestern habe ich einen Film gesehen.',
 '今|いま|ima|jetzt|今、何時？|Ima, nanji?|Wie spät ist es jetzt?',
 '朝|あさ|asa|Morgen (Tageszeit)|朝は眠い。|Asa wa nemui.|Morgens bin ich müde.',
 '夜|よる|yoru|Abend, Nacht|夜は星がきれい。|Yoru wa hoshi ga kirei.|Nachts sind die Sterne schön.',
 '時間|じかん|jikan|Zeit; Stunde|時間がない！|Jikan ga nai!|Ich habe keine Zeit!',
 '毎日|まいにち|mainichi|jeden Tag|毎日日本語を勉強する。|Mainichi Nihongo o benkyō suru.|Ich lerne jeden Tag Japanisch.',
 '週末|しゅうまつ|shūmatsu|Wochenende|週末は何をする？|Shūmatsu wa nani o suru?|Was machst du am Wochenende?'
];

const verbs = [
 '食べる|たべる|taberu|essen|何を食べる？|Nani o taberu?|Was isst du?',
 '飲む|のむ|nomu|trinken|水を飲む。|Mizu o nomu.|Ich trinke Wasser.',
 '行く|いく|iku|gehen, fahren|どこに行く？|Doko ni iku?|Wohin gehst du?',
 '来る|くる|kuru|kommen|友達が来る。|Tomodachi ga kuru.|Ein Freund kommt.',
 '見る|みる|miru|sehen, schauen|YouTubeを見る。|Yūchūbu o miru.|Ich schaue YouTube.',
 '聞く|きく|kiku|hören; fragen|音楽を聞く。|Ongaku o kiku.|Ich höre Musik.',
 '話す|はなす|hanasu|sprechen|日本語を話せますか。|Nihongo o hanasemasu ka.|Können Sie Japanisch sprechen?',
 'する||suru|machen, tun|ゲームをする。|Gēmu o suru.|Ich zocke.',
 '分かる|わかる|wakaru|verstehen|分かった！|Wakatta!|Verstanden!',
 '寝る|ねる|neru|schlafen (gehen)|もう寝る。|Mō neru.|Ich gehe jetzt schlafen.',
 '買う|かう|kau|kaufen|新しい靴を買った。|Atarashii kutsu o katta.|Ich habe neue Schuhe gekauft.',
 '作る|つくる|tsukuru|machen, herstellen, kochen|カレーを作ろう。|Karē o tsukurō.|Lass uns Curry kochen.',
 '待つ|まつ|matsu|warten|ここで待ってて。|Koko de mattete.|Warte hier.',
 '遊ぶ|あそぶ|asobu|spielen, abhängen|週末、遊ぼう！|Shūmatsu, asobō!|Lass uns am Wochenende was machen!',
 '走る|はしる|hashiru|rennen|犬が走っている。|Inu ga hashitte iru.|Der Hund rennt.',
 '書く|かく|kaku|schreiben|名前を書いてください。|Namae o kaite kudasai.|Schreiben Sie bitte Ihren Namen.',
 '読む|よむ|yomu|lesen|漫画を読む。|Manga o yomu.|Ich lese Manga.',
 '帰る|かえる|kaeru|nach Hause gehen|もう帰ろう。|Mō kaerō.|Lass uns jetzt heimgehen.',
 '歌う|うたう|utau|singen|カラオケで歌う。|Karaoke de utau.|Ich singe beim Karaoke.'
];

const adj = [
 '大きい|おおきい|ōkii|groß|大きい犬！|Ōkii inu!|Ein großer Hund!',
 '小さい|ちいさい|chiisai|klein|小さい猫がいる。|Chiisai neko ga iru.|Da ist eine kleine Katze.',
 '高い|たかい|takai|hoch; teuer|この時計は高い。|Kono tokei wa takai.|Diese Uhr ist teuer.',
 '安い|やすい|yasui|billig, günstig|安くておいしい！|Yasukute oishii!|Günstig und lecker!',
 '新しい|あたらしい|atarashii|neu|新しいスマホを買った。|Atarashii sumaho o katta.|Ich habe ein neues Smartphone gekauft.',
 '古い|ふるい|furui|alt (Dinge)|この家は古い。|Kono ie wa furui.|Dieses Haus ist alt.',
 '暑い|あつい|atsui|heiß (Wetter)|今日は本当に暑い。|Kyō wa hontō ni atsui.|Heute ist es echt heiß.',
 '寒い|さむい|samui|kalt (Wetter)|冬は寒い。|Fuyu wa samui.|Im Winter ist es kalt.',
 '楽しい|たのしい|tanoshii|macht Spaß|旅行は楽しかった！|Ryokō wa tanoshikatta!|Die Reise hat Spaß gemacht!',
 '難しい|むずかしい|muzukashii|schwierig|漢字は難しい。|Kanji wa muzukashii.|Kanji sind schwierig.',
 '簡単|かんたん|kantan|einfach, leicht|このレシピは簡単です。|Kono reshipi wa kantan desu.|Dieses Rezept ist einfach.',
 '好き|すき|suki|mögen, Lieblings-|何の食べ物が好き？|Nan no tabemono ga suki?|Welches Essen magst du?',
 '嫌い|きらい|kirai|nicht mögen|虫が嫌い。|Mushi ga kirai.|Ich mag keine Insekten.',
 'きれい||kirei|schön; sauber|夜景がきれい！|Yakei ga kirei!|Die Aussicht bei Nacht ist wunderschön!',
 '静か|しずか|shizuka|ruhig, leise|図書館では静かにしてください。|Toshokan de wa shizuka ni shite kudasai.|In der Bibliothek bitte leise sein.',
 '元気|げんき|genki|munter, gesund, fit|元気？|Genki?|Wie geht’s?',
 '速い|はやい|hayai|schnell|新幹線は速い！|Shinkansen wa hayai!|Der Shinkansen ist schnell!',
 '眠い|ねむい|nemui|müde, schläfrig|眠い…もう寝る。|Nemui… mō neru.|Ich bin müde … ich geh schlafen.'
];

window.DL_DECKS = [
 { id: 'hira', name: 'Hiragana', kind: 'kana', items: hira },
 { id: 'kata', name: 'Katakana', kind: 'kana', items: kata },
 { id: 'shorts', name: 'Shorts-Japanisch', kind: 'word', items: shorts },
 { id: 'phrases', name: 'Alltagssätze', kind: 'word', items: phrases },
 { id: 'food', name: 'Essen & Trinken', kind: 'word', items: food },
 { id: 'nature', name: 'Tiere & Natur', kind: 'word', items: nature },
 { id: 'people', name: 'Menschen', kind: 'word', items: people },
 { id: 'places', name: 'Orte & Reisen', kind: 'word', items: places },
 { id: 'time', name: 'Zeit & Zahlen', kind: 'word', items: time },
 { id: 'verbs', name: 'Verben', kind: 'word', items: verbs },
 { id: 'adj', name: 'Adjektive', kind: 'word', items: adj }
];
})();

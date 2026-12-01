"""
スーパーマーケット見立て市況ビューワー：品目定義マスタ（全35品目）
1F: 世界の原料・エネルギー・為替（20品目）
2F: 日本の株式・業種・国内経済指標（15品目）
"""

ITEMS_MASTER = [
    {
        "id": "usdjpy",
        "name": "ドル円レート",
        "short_name": "ドル円",
        "floor": "1F",
        "store": "supermarket",
        "category": "為替・通貨",
        "priority": "high",
        "importance": 5,
        "ticker": "JPY=X",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円/ドル",
        "raw_unit_label": "JPY/USD",
        "sample_base": 152.5,
        "summary": "米ドルと日本円の交換比率。日本の輸入物価や輸出企業の採算を左右する最重要の基準値です。",
        "why_important": "日本はエネルギーや食料の多くを輸入に頼っているため、円安（数値上昇）が進むと海外相場が変わらなくても国内のあらゆる商品の仕入れ値が跳ね上がります。",
        "drivers": [
            "日米の政策金利差（日銀の利上げ vs 米FRBの利下げ動向）",
            "日本の貿易収支（原油・LNG等の輸入決済によるドル買い需要）",
            "政府・日銀による為替介入への警戒感や投機筋のポジション動向"
        ],
        "winners_losers": {
            "up_happy": "自動車・電機などの輸出大手企業、海外資産や外貨建て収益を持つ総合商社・投資家、国内のインバウンド観光業",
            "up_sad": "エネルギーや食料品を輸入する国内企業（電力・ガス・食品メーカー）、ガソリン代や食費が上がる一般消費者",
            "down_happy": "輸入コストが下がる食品・小売・電力業界、海外旅行に行く個人や一般消費者",
            "down_sad": "海外売上比率の高い輸出製造業（円換算利益が目減り）、外貨建て資産の保有者"
        },
        "history_story": "戦後1949年から1971年まで1ドル＝360円の固定相場制が続きました。1971年のニクソン・ショックと1973年の変動相場制移行を経て、1985年のプラザ合意以降は急激な円高が進行。2011年には1ドル75円台の戦後最高値を記録しましたが、2022年以降は日米金利差拡大により150〜160円台の歴史的円安水準へ大きく振れました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E5%A4%96%E5%9B%BD%E7%82%BA%E6%9B%BF%E5%B8%82%E5%A0%B4",
        "ripple_to": [
            "wti_oil",
            "gold",
            "wheat",
            "nikkei225",
            "jp_trading"
        ]
    },
    {
        "id": "eurjpy",
        "name": "ユーロ円レート",
        "short_name": "ユーロ円",
        "floor": "1F",
        "store": "supermarket",
        "category": "為替・通貨",
        "priority": "normal",
        "importance": 4,
        "ticker": "EURJPY=X",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円/ユーロ",
        "raw_unit_label": "JPY/EUR",
        "sample_base": 164.2,
        "summary": "欧州単一通貨ユーロと日本円の交換比率。欧州からの輸入品や日本企業の欧州事業の収益に直結します。",
        "why_important": "ドル円と並ぶ主要通貨ペアで、欧州中央銀行（ECB）の金融政策や欧州景気の強弱を映し出します。",
        "drivers": [
            "欧州中央銀行（ECB）と日銀の政策金利差",
            "ドイツ・フランスなどユーロ圏の製造業景況感やエネルギー事情",
            "世界的なリスクオン（円売り・ユーロ買い）とリスクオフ（円買い）の流れ"
        ],
        "winners_losers": {
            "up_happy": "欧州向けに精密機器・自動車・カメラ等を輸出する日本企業、欧州観光客を受け入れる観光業",
            "up_sad": "欧州産のワイン・チーズ・高級ブランド品・医薬品を輸入する商社と国内消費者",
            "down_happy": "欧州からの輸入品を扱う小売業者、欧州へ渡航する日本人旅行者",
            "down_sad": "欧州現地法人からの配当・利益を円換算する日本のグローバルメーカー"
        },
        "history_story": "1999年に欧州11カ国の単一通貨として誕生し、2002年に紙幣・硬貨の流通が始まりました。2008年のリーマンショック前には1ユーロ＝170円近くまで上昇しましたが、2010年代の欧州債務危機（ギリシャ危機）では94円台まで急落。近年は再び160円〜170円台の歴史的高値圏で推移しています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E3%83%A6%E3%83%BC%E3%83%AD",
        "ripple_to": [
            "usdjpy",
            "nikkei225",
            "jp_semi"
        ]
    },
    {
        "id": "wti_oil",
        "name": "WTI原油",
        "short_name": "WTI原油",
        "floor": "1F",
        "store": "supermarket",
        "category": "エネルギー",
        "priority": "high",
        "importance": 5,
        "ticker": "CL=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.00628981,
        "unit_label": "円/L",
        "raw_unit_label": "USD/bbl",
        "sample_base": 70.5,
        "summary": "米国テキサス州産を中心とする標準原油の先物価格。世界のエネルギー価格の基準となる『産業の血液』です。",
        "why_important": "ガソリン・軽油・電気代だけでなく、プラスチック製品・化学肥料・輸送コストなど、生活と産業のあらゆるコストの源流になります。",
        "drivers": [
            "OPECプラス（石油輸出国機構＋ロシア等）の協調減産・増産決定",
            "中東やウクライナ等の地政学リスクによる供給途絶懸念",
            "米国・中国の景気動向と米国の週間原油在庫統計"
        ],
        "winners_losers": {
            "up_happy": "産油国、海外油田・ガス権益を持つ総合商社、在庫評価益が出る石油元売企業",
            "up_sad": "トラック運送・航空・海運などの物流業、プラスチックを使う化学メーカー、ガソリン・電気代が上がる一般家計",
            "down_happy": "燃料費が下がる運輸・航空・電力業界、包装資材コストが下がる食品・日用品メーカー、ドライバーや一般消費者",
            "down_sad": "産油国の国家財政、資源開発企業、在庫評価損を抱える石油元売会社"
        },
        "history_story": "1983年にニューヨーク商業取引所（NYMEX）で先物取引が開始されました。1973年・1979年のオイルショックで世界経済を揺るがした原油は、2008年に1バレル147ドルの史上最高値を記録。逆に2020年4月のコロナ禍では需要蒸発と貯蔵タンク不足から史上初のマイナス価格（-37ドル）をつける異常事態も経験しました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E3%82%A6%E3%82%A8%E3%82%B9%E3%83%88%E3%83%BB%E3%83%86%E3%82%AD%E3%82%B5%E3%82%B9%E3%83%BB%E3%82%A4%E3%83%B3%E3%82%BF%E3%83%BC%E3%83%9F%E3%83%87%E3%82%A8%E3%83%BC%E3%83%88",
        "ripple_to": [
            "rbob_gas",
            "heating_oil",
            "jp_oil",
            "jp_electric",
            "jp_chemical",
            "jp_shipping"
        ]
    },
    {
        "id": "brent_oil",
        "name": "ブレント原油",
        "short_name": "ブレント原油",
        "floor": "1F",
        "store": "specialty_energy",
        "category": "エネルギー",
        "priority": "normal",
        "importance": 4,
        "ticker": "BZ=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.00628981,
        "unit_label": "円/L",
        "raw_unit_label": "USD/bbl",
        "sample_base": 74.2,
        "summary": "欧州北海産の原油指標。欧州・アジア・中東の原油取引の基準価格として使われます。",
        "why_important": "海上輸送される原油の国際基準であり、中東や紅海・ホルムズ海峡の緊張にWTI原油よりも敏感に反応します。",
        "drivers": [
            "中東の軍事衝突や紅海・スエズ運河のタンカー航行リスク",
            "欧州の精製需要とOPECプラスの生産枠調整",
            "北海油田のメンテナンスや生産量推移"
        ],
        "winners_losers": {
            "up_happy": "中東・欧州・アフリカ等の産油国、資源権益を保有する総合商社",
            "up_sad": "中東原油に大きく依存する日本・アジアの製油所や電力・化学産業",
            "down_happy": "輸入原油調達コストが下がるアジア・欧州のエネルギー消費国と一般消費者",
            "down_sad": "北海油田の運営企業や産油国政府"
        },
        "history_story": "1970年代にイギリスとノルウェーの間の北海で開発されたブレント油田に由来します。内陸パイプライン輸送が中心の米国WTIと異なり、海上でタンカーに積み込んで世界中へ運べるため、現在では世界で取引される原油の約3分の2の価格決定基準として使われています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E3%83%96%E3%83%AC%E3%83%B3%E3%83%88%E5%8E%9F%E6%B2%B9",
        "ripple_to": [
            "wti_oil",
            "jp_oil",
            "jp_shipping"
        ]
    },
    {
        "id": "nat_gas",
        "name": "天然ガス（米国）",
        "short_name": "天然ガス",
        "floor": "1F",
        "store": "supermarket",
        "category": "エネルギー",
        "priority": "high",
        "importance": 4,
        "ticker": "NG=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円/MMBtu",
        "raw_unit_label": "USD/MMBtu",
        "sample_base": 2.85,
        "summary": "火力発電や都市ガス、化学原料に使われるクリーンエネルギーの国際指標です。",
        "why_important": "日本の発電の多くをLNG（液化天然ガス）が担っているため、電気料金やガス料金の改定、電力会社の収支に大きく影響します。",
        "drivers": [
            "北米・欧州・アジアの厳冬（暖房需要）や猛暑（冷房用電力需要）",
            "米国のLNG輸出基地の稼働状況と地下ガス貯蔵量",
            "ロシア産パイプラインガスの供給動向や地政学リスク"
        ],
        "winners_losers": {
            "up_happy": "米国シェールガス生産企業、LNGプロジェクト権益を持つ日本の総合商社",
            "up_sad": "火力発電燃料が高騰する日本の電力会社・都市ガス会社、電気代が上がる一般家庭や工場",
            "down_happy": "発電燃料コストが下がる電力・ガス業界、電気料金負担が軽くなる家計・データセンター運営企業",
            "down_sad": "北米のガス開発企業やLNG輸出事業者"
        },
        "history_story": "かつて天然ガスはパイプラインで繋がった地域内でしか取引できないローカル燃料でしたが、-162℃に冷却して体積を600分の1にするLNG（液化天然ガス）技術と専用タンカーの発達で国際商品化しました。日本は1969年にアラスカから世界初のLNG輸入を開始し、現在も世界最大級のLNG輸入国です。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E5%A4%A9%E7%84%B6%E3%82%AC%E3%82%B9",
        "ripple_to": [
            "jp_electric",
            "jp_trading",
            "jp_chemical"
        ]
    },
    {
        "id": "rbob_gas",
        "name": "RBOBガソリン先物",
        "short_name": "ガソリン先物",
        "floor": "1F",
        "store": "specialty_energy",
        "category": "エネルギー",
        "priority": "normal",
        "importance": 3,
        "ticker": "RB=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.264172,
        "unit_label": "円/L",
        "raw_unit_label": "USD/gal",
        "sample_base": 2.05,
        "summary": "米国市場で取引される精製済みガソリンの先物価格。季節（ドライブシーズン等）で大きく変動します。",
        "why_important": "原油価格に製油所の稼働状況や在庫水準が加味されるため、消費者に近い燃料コストの先行指標になります。",
        "drivers": [
            "米国の夏季ドライブシーズン（5〜8月）の自動車燃料需要",
            "ハリケーン襲来や定期修理による製油所の稼働率低下",
            "ベースとなる原油価格の変動"
        ],
        "winners_losers": {
            "up_happy": "精製マージンが拡大する石油精製会社・元売企業",
            "up_sad": "マイカー通勤者、社用車を多く抱える営業・サービス業、レジャー産業",
            "down_happy": "ガソリンスタンドでの給油代が下がる一般ドライバー・物流業者",
            "down_sad": "精製利幅が縮小する石油精製会社"
        },
        "history_story": "RBOBは環境配慮型ガソリン基材（Reformulated Blendstock for Oxygenate Blending）の略称です。2005年に従来の有鉛・MTBE添加ガソリンに代わるクリーン燃料基準の指標としてNYMEXに上場され、世界のガソリン市況の先行指標となりました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E3%82%AC%E3%82%BD%E3%83%AA%E3%83%B3",
        "ripple_to": [
            "jp_oil",
            "jp_shipping"
        ]
    },
    {
        "id": "heating_oil",
        "name": "ヒーティングオイル（灯油・軽油）",
        "short_name": "灯油・軽油指標",
        "floor": "1F",
        "store": "specialty_energy",
        "category": "エネルギー",
        "priority": "normal",
        "importance": 3,
        "ticker": "HO=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.264172,
        "unit_label": "円/L",
        "raw_unit_label": "USD/gal",
        "sample_base": 2.25,
        "summary": "暖房用灯油やトラック輸送用の軽油（ディーゼル燃料）の国際指標です。",
        "why_important": "冬季の暖房需要やトラック物流・建設重機の燃料コストを直接反映するため、実体経済の輸送コストを見る指標になります。",
        "drivers": [
            "北半球の冬季の寒波・暖房需要の強弱",
            "トラック貨物輸送や建設工事の稼働量",
            "製油所における中間留分（軽油・灯油・ジェット燃料）の在庫水準"
        ],
        "winners_losers": {
            "up_happy": "石油精製会社、省エネ暖房機器メーカー",
            "up_sad": "トラック運送会社、建設会社（重機燃料）、寒冷地の灯油暖房世帯、農業・漁業者",
            "down_happy": "物流業者、建設現場、寒冷地の家庭、農林水産業",
            "down_sad": "石油元売の精製部門"
        },
        "history_story": "米国北東部の住宅暖房用燃料として1978年にNYMEXで世界初のエネルギー先物として上場されました。現在では成分がほぼ同じディーゼル軽油や航空機ジェット燃料の価格ヘッジにも広く使われており、実体経済のモノの動きを映す指標となっています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E8%BB%BD%E6%B2%B9",
        "ripple_to": [
            "jp_shipping",
            "jp_construction",
            "jp_oil"
        ]
    },
    {
        "id": "gold",
        "name": "金（ゴールド）",
        "short_name": "金地金",
        "floor": "1F",
        "store": "supermarket",
        "category": "貴金属",
        "priority": "high",
        "importance": 5,
        "ticker": "GC=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.03215075,
        "unit_label": "円/g",
        "raw_unit_label": "USD/oz",
        "sample_base": 2650.0,
        "summary": "『有事の金』と呼ばれる世界共通の安全資産。発行体がないため通貨価値の裏返しとして買われます。",
        "why_important": "インフレ懸念・地政学リスク・中央銀行の利下げ観測が強まると上昇し、世界経済の不安度と通貨の信認を測る温度計になります。",
        "drivers": [
            "米国の実質金利（金利が下がると利息を生まない金が買われやすい）",
            "新興国の中央銀行による外貨準備としての金買い増し",
            "戦争・金融危機・インフレによる法定通貨への不安"
        ],
        "winners_losers": {
            "up_happy": "金鉱山会社、金地金・純金積立の保有者、貴金属リサイクル・買取業者",
            "up_sad": "宝飾品メーカー・購入者、電子部品の金めっきコストが上がる精密機器メーカー",
            "down_happy": "宝飾品・ブライダル業界、電子部品メーカー、これから金を買い増したい投資家",
            "down_sad": "金鉱山会社、既存の金保有者"
        },
        "history_story": "人類が紀元前から価値の保存手段として用いてきた金属です。19世紀〜20世紀半ばまでは各国通貨の価値を金と結びつける『金本位制』が敷かれていましたが、1971年のニクソン・ショックで金とドルの交換が停止。以降は『無国籍通貨』として世界情勢の不安を映す鏡となりました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E9%87%91",
        "ripple_to": [
            "silver",
            "usdjpy",
            "jp_nonferrous"
        ]
    },
    {
        "id": "silver",
        "name": "銀（シルバー）",
        "short_name": "銀地金",
        "floor": "1F",
        "store": "specialty_energy",
        "category": "貴金属",
        "priority": "normal",
        "importance": 3,
        "ticker": "SI=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.03215075,
        "unit_label": "円/g",
        "raw_unit_label": "USD/oz",
        "sample_base": 31.2,
        "summary": "貴金属としての側面と、太陽光パネルや電子部品に使われる産業用金属の二面性を持つ素材です。",
        "why_important": "金に連動しつつ値動きが激しい特徴があり、再生可能エネルギー（太陽光発電）や電子機器の需要も映します。",
        "drivers": [
            "世界の太陽光パネル導入ペース（銀ペースト需要）",
            "金価格のトレンドと金銀比価（ゴールド・シルバー・レシオ）",
            "電気自動車（EV）や電子部品の生産動向"
        ],
        "winners_losers": {
            "up_happy": "銀鉱山会社、非鉄金属精錬メーカー、銀資産の保有者",
            "up_sad": "太陽光パネルメーカー、電子部品・銀食器メーカー",
            "down_happy": "再生可能エネルギー関連メーカー、電子部品業界",
            "down_sad": "鉱山会社や貴金属投資家"
        },
        "history_story": "かつては中国やメキシコ、日本の石見銀山などを通じて世界の貿易決済通貨（銀貨）の主役でした。1980年には米ハント兄弟による買い占め騒動で1オンス50ドル近くまで暴騰した歴史を持ち、現代では全金属中最高の電気伝導率を活かして太陽光発電の要となっています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E9%8A%80",
        "ripple_to": [
            "gold",
            "jp_semi",
            "jp_nonferrous"
        ]
    },
    {
        "id": "platinum",
        "name": "プラチナ（白金）",
        "short_name": "プラチナ",
        "floor": "1F",
        "store": "specialty_energy",
        "category": "貴金属",
        "priority": "normal",
        "importance": 3,
        "ticker": "PL=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.03215075,
        "unit_label": "円/g",
        "raw_unit_label": "USD/oz",
        "sample_base": 965.0,
        "summary": "自動車の排ガス浄化触媒や水素関連技術（燃料電池）に不可欠な希少金属です。",
        "why_important": "南アフリカなど特定国に生産が偏っており、自動車生産の動向や次世代水素エネルギー投資のバロメーターになります。",
        "drivers": [
            "世界の新車生産台数（特にディーゼル車・ハイブリッド車の排ガス触媒）",
            "南アフリカ鉱山の電力不足やストライキによる供給制約",
            "燃料電池車（FCV）や水電解装置など水素社会への投資期待"
        ],
        "winners_losers": {
            "up_happy": "南アフリカ等のプラチナ鉱山会社、貴金属リサイクル企業",
            "up_sad": "自動車メーカー（排ガス触媒コスト増）、宝飾品業界",
            "down_happy": "自動車メーカー、ブライダルジュエリー業界",
            "down_sad": "鉱山会社やプラチナ投資家"
        },
        "history_story": "年間採掘量が金の約20分の1しかない極めて希少な金属で、かつては金よりも高価な『貴金属の王様』でした。2015年のフォルクスワーゲン排ガス不正問題（ディーゼル離れ）を機に金との価格逆転が定着しましたが、現在は水素エネルギーの触媒として再注目されています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E7%99%BD%E9%87%91",
        "ripple_to": [
            "palladium",
            "jp_chemical"
        ]
    },
    {
        "id": "palladium",
        "name": "パラジウム",
        "short_name": "パラジウム",
        "floor": "1F",
        "store": "specialty_energy",
        "category": "貴金属",
        "priority": "normal",
        "importance": 3,
        "ticker": "PA=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.03215075,
        "unit_label": "円/g",
        "raw_unit_label": "USD/oz",
        "sample_base": 980.0,
        "summary": "ガソリン車の排ガス浄化装置や歯科材料、電子部品に広く使われる白金族金属です。",
        "why_important": "EVシフトの速度やガソリン車・ハイブリッド車の販売動向、ロシアなど供給国の輸出規制リスクを敏感に反映します。",
        "drivers": [
            "世界のガソリン車・ハイブリッド車の販売台数と排ガス規制強化",
            "ロシア（世界シェア約4割）と南アフリカの供給リスク",
            "割安なプラチナへの代替技術進展"
        ],
        "winners_losers": {
            "up_happy": "パラジウム生産国・鉱山会社、都市鉱山（廃車触媒リサイクル）業者",
            "up_sad": "ガソリン車・HV比率の高い自動車メーカー、歯科治療材料メーカー",
            "down_happy": "自動車メーカー、歯科医療業界",
            "down_sad": "鉱山会社やリサイクル業者"
        },
        "history_story": "1803年に小惑星パラスにちなんで命名されました。2010年代後半に世界的なディーゼル車離れとガソリン車の排ガス規制強化が重なったことで急騰し、2022年にはロシアのウクライナ侵攻による供給懸念から1オンス3,400ドル超の史上最高値を記録しました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E3%83%91%E3%83%A9%E3%82%B8%E3%82%A6%E3%83%A0",
        "ripple_to": [
            "platinum"
        ]
    },
    {
        "id": "copper",
        "name": "銅（ドクター・カッパー）",
        "short_name": "銅地金",
        "floor": "1F",
        "store": "supermarket",
        "category": "産業金属",
        "priority": "high",
        "importance": 5,
        "ticker": "HG=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 2.20462,
        "unit_label": "円/kg",
        "raw_unit_label": "USD/lb",
        "sample_base": 4.25,
        "summary": "電線・配管・モーター・EV・データセンターまであらゆる産業に使われる基礎金属です。",
        "why_important": "世界景気の先行きを正確に占うことから『ドクター・カッパー（経済の博士号）』と呼ばれ、建設・製造業の先行指標になります。",
        "drivers": [
            "中国・米国のインフラ投資や製造業PMIの景況感",
            "AIデータセンター建設・送電網増強・EV普及に伴う電線需要",
            "チリ・ペルーなど主要銅鉱山のストライキや品位低下"
        ],
        "winners_losers": {
            "up_happy": "銅鉱山権益を持つ総合商社・非鉄大手、銅スクラップ回収業者",
            "up_sad": "電線メーカー、建設・電気設備工事会社、家電・自動車メーカー",
            "down_happy": "建設会社、電気設備業者、電機・自動車メーカー",
            "down_sad": "鉱山会社、資源権益を保有する商社"
        },
        "history_story": "人類が石器時代の次に手にした金属（青銅器時代）であり、19世紀の電力網普及とともに現代文明の神経網となりました。日本の明治時代には足尾銅山や別子銅山が近代化の外貨獲得を支え、現在ではチリが世界最大の生産国として君臨しています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E9%8A%85",
        "ripple_to": [
            "jp_nonferrous",
            "jp_construction",
            "jp_semi",
            "jp_trading"
        ]
    },
    {
        "id": "aluminum",
        "name": "アルミニウム",
        "short_name": "アルミ地金",
        "floor": "1F",
        "store": "specialty_materials",
        "category": "産業金属",
        "priority": "high",
        "importance": 4,
        "ticker": "ALI=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.001,
        "unit_label": "円/kg",
        "raw_unit_label": "USD/ton",
        "sample_base": 2580.0,
        "summary": "建築サッシ・自動車部品・飲料缶・送電線などに使われる軽量金属。精錬に大量の電力を消費します。",
        "why_important": "『電気の缶詰』とも呼ばれ、世界の電力コスト上昇や建材・自動車生産の増減が価格に直結します。",
        "drivers": [
            "世界の電力価格（石炭・天然ガス高騰による精錬所の減産）",
            "自動車の軽量化需要と建築用アルミサッシの需要",
            "世界生産の約6割を占める中国の環境規制・生産枠上限"
        ],
        "winners_losers": {
            "up_happy": "安価な水力発電等で精錬できる海外アルミメーカー、アルミ缶リサイクル業者",
            "up_sad": "建材・サッシメーカー、飲料缶を使う食品・ビールメーカー、自動車部品会社",
            "down_happy": "住宅建材メーカー、飲料・食品メーカー、自動車産業",
            "down_sad": "アルミ精錬会社、スクラップ業者"
        },
        "history_story": "19世紀半ばまでは精錬が難しく金よりも高価な貴重品でしたが、1886年に電気分解による大量生産法（ホール・エルー法）が発明されて一気に普及しました。日本でもかつては国内精錬が行われていましたが、オイルショック後の電気代高騰により現在は100%を輸入地金とリサイクルで賄っています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E3%82%A2%E3%83%AB%E3%83%9F%E3%83%8B%E3%82%A6%E3%83%A0",
        "ripple_to": [
            "jp_construction",
            "jp_nonferrous",
            "jp_electric"
        ]
    },
    {
        "id": "lumber",
        "name": "木材（ランバー先物）",
        "short_name": "建築用木材",
        "floor": "1F",
        "store": "specialty_materials",
        "category": "建材・林産",
        "priority": "high",
        "importance": 4,
        "ticker": "LBS=F",
        "currency": "USD",
        "scale": 1.0,
        "unit_factor": 0.423776,
        "unit_label": "円/m³",
        "raw_unit_label": "USD/MBF",
        "sample_base": 545.0,
        "summary": "北米の住宅建設で使われる針葉樹製材の先物指標。過去の『ウッドショック』で注目されました。",
        "why_important": "住宅着工件数や住宅ローン金利の動きに敏感で、日本の輸入建材（米ツガ・合板など）の価格動向を占う先行指標になります。",
        "drivers": [
            "米国の住宅ローン金利と新築住宅着工件数",
            "北米の山火事や害虫被害、製材所の稼働状況",
            "海上コンテナ運賃の変動"
        ],
        "winners_losers": {
            "up_happy": "国内の林業・国産材製材業者（輸入材高騰で国産材にシフトするため）",
            "up_sad": "工務店・ハウスメーカー、マイホーム購入を検討している一般消費者",
            "down_happy": "住宅建設会社、リフォーム業者、マイホーム購入者",
            "down_sad": "北米の林業・製材企業"
        },
        "history_story": "北米のツーバイフォー住宅に使う針葉樹製材の指標としてシカゴ商業取引所（CME）に上場されています。2021年にはコロナ禍のテレワーク普及に伴う米国の空前の住宅ブームと供給網混乱が重なり、価格が通常の4倍以上に跳ね上がる『ウッドショック』を引き起こしました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E6%9C%A8%E6%9D%90",
        "ripple_to": [
            "jp_construction",
            "j_reit"
        ]
    },
    {
        "id": "wheat",
        "name": "小麦（シカゴ先物）",
        "short_name": "小麦",
        "floor": "1F",
        "store": "supermarket",
        "category": "穀物・食料",
        "priority": "high",
        "importance": 5,
        "ticker": "ZW=F",
        "currency": "USD",
        "scale": 0.01,
        "unit_factor": 0.0367437,
        "unit_label": "円/kg",
        "raw_unit_label": "USc/bu",
        "sample_base": 565.0,
        "summary": "パン・麺類・菓子の主原料となる世界三大穀物のひとつ。日本は消費量の約85%を輸入しています。",
        "why_important": "主要輸出国（米国・黒海沿岸・豪州）の異常気象や輸出規制で急騰しやすく、日本の食料品値上げに直結します。",
        "drivers": [
            "米国・カナダ・豪州・黒海沿岸の干ばつや低温などの天候要因",
            "ロシア・ウクライナ情勢や主要国の輸出制限措置",
            "日本の農林水産省による年2回の輸入小麦『政府売渡価格』改定"
        ],
        "winners_losers": {
            "up_happy": "穀物メジャー・商社、小麦の代替需要が増える国産米粉・米農家",
            "up_sad": "製パン・製麺・菓子メーカー、外食チェーン、日々の食費が増える一般消費者",
            "down_happy": "食品メーカー、パン屋・ラーメン店、一般消費者",
            "down_sad": "海外の小麦生産農家"
        },
        "history_story": "約1万年前に西アジアで栽培が始まった人類最古の作物のひとつです。日本では戦後の学校給食や食生活の洋風化で消費が急増し、現在は国家貿易品目として政府が一元輸入して製粉会社へ売り渡す仕組みをとっています。2022年のウクライナ侵攻時には『世界のパン籠』の輸出停止懸念から史上最高値圏へ急騰しました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E5%B0%8F%E9%BA%A6",
        "ripple_to": [
            "corn",
            "jp_food",
            "jp_trading"
        ]
    },
    {
        "id": "corn",
        "name": "トウモロコシ（シカゴ先物）",
        "short_name": "トウモロコシ",
        "floor": "1F",
        "store": "supermarket",
        "category": "穀物・食料",
        "priority": "high",
        "importance": 4,
        "ticker": "ZC=F",
        "currency": "USD",
        "scale": 0.01,
        "unit_factor": 0.039368,
        "unit_label": "円/kg",
        "raw_unit_label": "USc/bu",
        "sample_base": 430.0,
        "summary": "家畜の配合飼料・食品原料・バイオエタノール燃料に使われる用途の広い穀物です。",
        "why_important": "飼料価格を通じて牛肉・豚肉・鶏肉・卵・牛乳の価格を左右し、原油高の局面ではバイオ燃料需要でも上昇します。",
        "drivers": [
            "米国中西部（コーンベルト）の夏場の天候（受粉期の高温・乾燥リスク）",
            "ブラジル・アルゼンチンの作柄と中国の輸入需要",
            "原油価格の変動（ガソリンに混ぜるバイオエタノール採算）"
        ],
        "winners_losers": {
            "up_happy": "米国・南米の穀物農家、穀物商社、バイオエタノール事業者",
            "up_sad": "日本の養鶏・養豚・酪農などの畜産農家（配合飼料高騰）、肉・卵・乳製品を買う消費者",
            "down_happy": "畜産農家、食品・飲料メーカー、精肉・卵を買う一般家庭",
            "down_sad": "海外のトウモロコシ農家"
        },
        "history_story": "中南米を原産とし、大航海時代を経て世界最大の生産量を誇る穀物となりました。1848年に設立されたシカゴ商品取引所（CBOT）で最初に取引された穀物のひとつで、2000年代以降は米国のエネルギー政策（バイオエタノール義務化）により『食料』と『燃料』の2つの顔を持つようになりました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E3%83%88%E3%82%A6%E3%83%A2%E3%83%AD%E3%82%B3%E3%82%B7",
        "ripple_to": [
            "soybean",
            "wti_oil",
            "jp_food"
        ]
    },
    {
        "id": "soybean",
        "name": "大豆（シカゴ先物）",
        "short_name": "大豆",
        "floor": "1F",
        "store": "supermarket",
        "category": "穀物・食料",
        "priority": "high",
        "importance": 4,
        "ticker": "ZS=F",
        "currency": "USD",
        "scale": 0.01,
        "unit_factor": 0.0367437,
        "unit_label": "円/kg",
        "raw_unit_label": "USc/bu",
        "sample_base": 1015.0,
        "summary": "食用油・豆腐・納豆・醤油・味噌の原料であり、搾りかす（大豆ミール）は重要な家畜飼料になります。",
        "why_important": "日本の食卓の基本調味料や油脂製品のコストを決め、米国とブラジルの作柄・中国の輸入需要に大きく反応します。",
        "drivers": [
            "世界最大の輸入国である中国の豚飼育頭数（飼料用大豆ミール需要）",
            "米国コーンベルトとブラジル・アルゼンチンの天候",
            "バイオディーゼル燃料向けの植物油需要"
        ],
        "winners_losers": {
            "up_happy": "ブラジル・米国の農業生産者、穀物メジャー・商社",
            "up_sad": "製油メーカー、豆腐・納豆・味噌・醤油メーカー、畜産農家、一般家庭",
            "down_happy": "食用油・調味料メーカー、外食産業、一般消費者",
            "down_sad": "海外の大豆生産農家"
        },
        "history_story": "東アジア原産で日本の伝統食を支えてきた『畑の肉』です。20世紀後半に米国やブラジルで大規模栽培と搾油技術が発展し、現在では世界の植物油と家畜飼料の要となりました。2000年代以降の中国の経済成長に伴い、中国が世界の大豆貿易量の約6割を買い付ける巨大市場となっています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E5%A4%A7%E8%B1%86",
        "ripple_to": [
            "corn",
            "jp_food",
            "jp_trading"
        ]
    },
    {
        "id": "sugar",
        "name": "粗糖（NY砂糖11号）",
        "short_name": "砂糖（粗糖）",
        "floor": "1F",
        "store": "specialty_food",
        "category": "嗜好品・食品原料",
        "priority": "normal",
        "importance": 3,
        "ticker": "SB=F",
        "currency": "USD",
        "scale": 0.01,
        "unit_factor": 2.20462,
        "unit_label": "円/kg",
        "raw_unit_label": "USc/lb",
        "sample_base": 21.5,
        "summary": "サトウキビ等から作られる精製前の砂糖の国際指標。ブラジルとインドが二大生産国です。",
        "why_important": "清涼飲料水や菓子類のコストに影響するほか、サトウキビはバイオエタノール原料にもなるため原油相場とも連動します。",
        "drivers": [
            "ブラジルのサトウキビ収穫量とバイオエタノールへの振り向け比率",
            "インドのモンスーン（雨季）の降水量と輸出規制政策",
            "原油価格の上下動"
        ],
        "winners_losers": {
            "up_happy": "ブラジル・タイ等の製糖企業、北海道のテンサイ（甜菜）糖・沖縄のサトウキビ農家",
            "up_sad": "清涼飲料水・菓子・アイスクリームメーカー、製糖会社、一般消費者",
            "down_happy": "飲料・菓子メーカー、外食・カフェチェーン、一般消費者",
            "down_sad": "海外のサトウキビ農家・製糖会社"
        },
        "history_story": "大航海時代にヨーロッパ列強がカリブ海やブラジルでプランテーションを開拓した『白い黄金』として世界史を動かしました。日本では江戸時代まで高級薬品扱いでしたが、現在は国内の精糖会社が海外から粗糖を輸入して上白糖やグラニュー糖に精製しています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E7%A0%82%E7%B3%96",
        "ripple_to": [
            "wti_oil",
            "jp_food"
        ]
    },
    {
        "id": "coffee",
        "name": "コーヒー（アラビカ種）",
        "short_name": "コーヒー豆",
        "floor": "1F",
        "store": "specialty_food",
        "category": "嗜好品・食品原料",
        "priority": "normal",
        "importance": 3,
        "ticker": "KC=F",
        "currency": "USD",
        "scale": 0.01,
        "unit_factor": 2.20462,
        "unit_label": "円/kg",
        "raw_unit_label": "USc/lb",
        "sample_base": 265.0,
        "summary": "カフェやレギュラーコーヒーで広く使われるアラビカ種コーヒー豆の国際先物価格です。",
        "why_important": "最大生産国ブラジルの干ばつ・霜害や海上輸送の混乱で乱高下しやすく、カフェチェーンや家庭用コーヒーの価格改定に直結します。",
        "drivers": [
            "最大生産国ブラジルの干ばつ・霜害（特に6〜8月の南半球冬季）",
            "ベトナム（ロブスタ種）の不作による代替買い",
            "紅海迂回など海上コンテナ輸送の遅延・運賃高騰"
        ],
        "winners_losers": {
            "up_happy": "中南米・アフリカのコーヒー農園、取引単価が上がる専門商社",
            "up_sad": "カフェチェーン・喫茶店、缶コーヒー・焙煎メーカー、コーヒー愛飲家",
            "down_happy": "カフェチェーン、飲料メーカー、一般消費者",
            "down_sad": "生産国のコーヒー農家"
        },
        "history_story": "エチオピア高原を原産とし、17世紀に欧州のコーヒーハウス文化とともに世界へ広がりました。ブラジルでの異常気象（1975年の『黒い霜』など）のたびに相場が数倍に跳ね上がる歴史を繰り返しており、農産物の中でも特に天候による値動きが激しい品目として知られます。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E3%82%B3%E3%83%BC%E3%83%92%E3%83%BC%E8%B1%86",
        "ripple_to": [
            "jp_food",
            "jp_shipping"
        ]
    },
    {
        "id": "cotton",
        "name": "綿花（NY綿花2号）",
        "short_name": "綿花",
        "floor": "1F",
        "store": "specialty_food",
        "category": "繊維・農産",
        "priority": "normal",
        "importance": 3,
        "ticker": "CT=F",
        "currency": "USD",
        "scale": 0.01,
        "unit_factor": 2.20462,
        "unit_label": "円/kg",
        "raw_unit_label": "USc/lb",
        "sample_base": 71.0,
        "summary": "衣料品やタオル・寝具の天然繊維原料。アパレル産業の川上指標です。",
        "why_important": "世界のアパレル消費の勢いや天候要因を映し、合成繊維（ポリエステル＝原油由来）との代替関係でも動きます。",
        "drivers": [
            "米国テキサス州・インド・中国の綿花作柄と天候",
            "世界のアパレル消費動向と紡績工場の稼働率",
            "競合するポリエステル繊維（原油由来）の価格動向"
        ],
        "winners_losers": {
            "up_happy": "米国・インド等の綿花農家、代替需要が増える化学繊維メーカー",
            "up_sad": "アパレルブランド、タオル・寝具メーカー、衣料品を買う消費者",
            "down_happy": "アパレル小売店、繊維メーカー、一般消費者",
            "down_sad": "綿花生産農家"
        },
        "history_story": "18世紀のイギリス産業革命（紡績機の発明）を牽引し、明治日本の近代化でも紡績業が主力輸出産業となりました。現在でも天然繊維の王様として、世界各地の気候変動や貿易政策に敏感に反応する国際商品取引の代表格です。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E7%B6%BF%E8%8A%B1",
        "ripple_to": [
            "wti_oil",
            "jp_chemical"
        ]
    },
    {
        "id": "nikkei225",
        "name": "日経平均株価",
        "short_name": "日経平均",
        "floor": "2F",
        "store": "supermarket",
        "category": "日本株指数",
        "priority": "high",
        "importance": 5,
        "ticker": "^N225",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 38800.0,
        "summary": "東京証券取引所プライム市場を代表する225銘柄から算出される日本株の看板指数です。",
        "why_important": "日本企業の業績期待、海外投資家の資金流入、為替（ドル円）の動きを総合的に映す日本経済の顔です。",
        "drivers": [
            "米国株（特にハイテク株・S&P500）の動向と海外投資家の売買",
            "ドル円レートの変動（円安は輸出主力株の追い風になりやすい）",
            "日本企業の決算業績・自社株買い・東証の資本効率改善要請"
        ],
        "winners_losers": {
            "up_happy": "株式・投資信託（NISA等）の保有者、証券会社、企業の資金調達・設備投資意欲",
            "up_sad": "これから安く株を買い集めたい投資家、株価下落に賭ける空売り勢",
            "down_happy": "押し目買いを狙う長期積立投資家",
            "down_sad": "株式保有者、企業マインドや個人消費の冷え込み"
        },
        "history_story": "1950年に算出が開始され（1949年5月の東証再開時の平均株価176円21銭が基準）、戦後の高度経済成長とともに上昇。1989年12月29日にバブル期の最高値38,915円をつけた後、長い低迷期を経て2024年2月に約34年ぶりに史上最高値を更新し4万円の大台を突破しました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E6%97%A5%E7%B5%8C%E5%B9%B3%E5%9D%87%E6%A0%AA%E4%BE%A1",
        "ripple_to": [
            "topix_etf",
            "jp_semi",
            "jp_trading",
            "jp_bank"
        ]
    },
    {
        "id": "topix_etf",
        "name": "TOPIX（連動ETF 1306）",
        "short_name": "TOPIX指数",
        "floor": "2F",
        "store": "supermarket",
        "category": "日本株指数",
        "priority": "high",
        "importance": 5,
        "ticker": "1306.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 2780.0,
        "summary": "東証プライム市場全体の時価総額を反映するTOPIXに連動する代表ETF。日本市場全体の広がりを示します。",
        "why_important": "値がさ株の影響を受けやすい日経平均と比べ、銀行・自動車・建設・素材など国内の幅広い業種の体温を正確に測れます。",
        "drivers": [
            "銀行・自動車・商社・建設など日本の主力産業全体の業績動向",
            "国内金利の上昇（銀行株等のウェイトが高いため日経平均より反応しやすい）",
            "年金積立金管理運用独立行政法人（GPIF）や海外機関投資家の資金フロー"
        ],
        "winners_losers": {
            "up_happy": "日本株インデックス投資家、国内の幅広い業種の企業・従業員",
            "up_sad": "新規で割安株を探している投資家",
            "down_happy": "積立投資で口数を多く買いたい個人投資家",
            "down_sad": "日本株全体の保有者、企業年金の運用"
        },
        "history_story": "1968年1月4日の時価総額を100として算出が始まった東証株価指数（TOPIX）に連動する代表ETFです。1989年12月のバブル期最高値（2,884ポイント）を2024年7月に約34年半ぶりに更新し、日本企業の構造改革と稼ぐ力の回復を象徴する指標となりました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E6%9D%B1%E8%A8%BC%E6%A0%AA%E4%BE%A1%E6%8C%87%E6%95%B0",
        "ripple_to": [
            "nikkei225",
            "jp_bank",
            "jp_construction"
        ]
    },
    {
        "id": "j_reit",
        "name": "東証REIT指数（連動ETF 1343）",
        "short_name": "J-REIT指数",
        "floor": "2F",
        "store": "supermarket",
        "category": "不動産・金利感応",
        "priority": "high",
        "importance": 4,
        "ticker": "1343.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 1820.0,
        "summary": "オフィスビル・物流施設・商業施設・賃貸マンション等に投資する不動産投資信託（J-REIT）の全体指標です。",
        "why_important": "長期金利の上昇（借入コスト増）に弱く、賃料上昇・インフレに強い性質があるため、国内の不動産市況と金利観を映す鏡になります。",
        "drivers": [
            "日本の10年国債利回り（長期金利）の上下動",
            "東京都心5区のオフィス空室率と平均賃料の推移",
            "インバウンド回復によるホテル・商業施設の収益動向"
        ],
        "winners_losers": {
            "up_happy": "不動産オーナー・REIT投資家（分配金利回り＋値上がり益）、不動産デベロッパー",
            "up_sad": "高利回りでREITを新規購入したい投資家",
            "down_happy": "利回り上昇（価格低下）のタイミングで高配当を狙うインカム投資家",
            "down_sad": "既存のREIT保有者、資金調達コストが上がる不動産会社"
        },
        "history_story": "2001年9月に日本初の不動産投資信託（J-REIT）2銘柄が東証に上場して市場が誕生しました。少額から都心の大型ビルや物流施設のオーナーになれる仕組みとして成長し、2003年3月末を1,000として算出される東証REIT指数は日本の不動産と金利動向のバロメーターです。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E4%B8%8D%E5%8B%95%E7%94%A3%E6%8A%95%E8%B3%87%E4%BF%A1%E8%A8%97",
        "ripple_to": [
            "jp_bank",
            "jp_construction"
        ]
    },
    {
        "id": "jp_steel",
        "name": "国内鉄鋼指標（日本製鉄）",
        "short_name": "国内鉄鋼",
        "floor": "2F",
        "store": "supermarket",
        "category": "素材・鉄鋼",
        "priority": "high",
        "importance": 5,
        "ticker": "5401.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 3150.0,
        "summary": "国内最大手の鉄鋼メーカーの株価を代理指標とし、H形鋼・異形棒鋼・鋼板など国内鋼材市況の体温を測ります。",
        "why_important": "建設・自動車・造船の要である鋼材の値上げ浸透力や、鉄鉱石・原料炭コストとのスプレッド（利幅）を映し出します。",
        "drivers": [
            "国内の大型再開発・インフラ工事向けのH形鋼・棒鋼需要",
            "鉄鉱石・原料炭の輸入価格と鋼材販売価格の利幅（マージン）",
            "中国の過剰生産による安価な鋼材輸出の圧力"
        ],
        "winners_losers": {
            "up_happy": "鉄鋼メーカー・鉄鋼商社（値上げ浸透と採算改善のサイン）",
            "up_sad": "鋼材を大量に調達するゼネコン・サブコン、自動車・造船メーカー",
            "down_happy": "建設会社、自動車・機械メーカー（鋼材調達コストの落ち着き）",
            "down_sad": "鉄鋼メーカー、電炉・鉄スクラップ業者"
        },
        "history_story": "1901年の官営八幡製鐵所の操業開始をルーツとし、戦後復興と高度経済成長を『鉄は国家なり』の言葉通り支えました。新日本製鐵と住友金属工業の経営統合（2012年）などを経て、現在は脱炭素（電炉化・水素還元製鉄）への巨額投資を進める日本の基幹産業です。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC%E8%A3%BD%E9%89%84",
        "ripple_to": [
            "jp_construction",
            "jp_shipping"
        ]
    },
    {
        "id": "jp_construction",
        "name": "国内建設指標（大林組）",
        "short_name": "国内建設",
        "floor": "2F",
        "store": "supermarket",
        "category": "建設・インフラ",
        "priority": "high",
        "importance": 4,
        "ticker": "1802.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 1950.0,
        "summary": "スーパーゼネコン大手の株価を代理指標とし、国内の公共工事・民間再開発・資材高騰への転嫁状況を映します。",
        "why_important": "1Fの銅・アルミ・木材や2Fの鉄鋼・セメントといった資材コスト上昇を、受注単価に転嫁できているかのバロメーターです。",
        "drivers": [
            "首都圏再開発・半導体工場・データセンター建設の受注動向",
            "国土強靭化などの公共事業予算と発注単価",
            "建設資材価格と技能労働者の労務費上昇（2024年問題以降の時間外規制）"
        ],
        "winners_losers": {
            "up_happy": "ゼネコン・専門工事業者、建設機械・資材レンタル業界（受注採算改善のサイン）",
            "up_sad": "建設発注者（不動産デベロッパー、設備投資を行う製造業、自治体の公共事業予算）",
            "down_happy": "建設費高騰による計画延期を避けたい不動産・事業会社",
            "down_sad": "建設会社（資材高・人手不足による採算悪化懸念）"
        },
        "history_story": "1892年創業のスーパーゼネコンの一角で、東京スカイツリーや六本木ヒルズなど日本のランドマークを数多く手がけてきました。日本の建設業はGDPの約1割、就業者約480万人を抱える巨大産業であり、資材市況と国内設備投資のリアルな現場を映し出します。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E5%A4%A7%E6%9E%97%E7%B5%84",
        "ripple_to": [
            "jp_steel",
            "jp_cement",
            "j_reit"
        ]
    },
    {
        "id": "jp_cement",
        "name": "国内セメント指標（太平洋セメント）",
        "short_name": "国内セメント",
        "floor": "2F",
        "store": "specialty_materials",
        "category": "建設資材",
        "priority": "normal",
        "importance": 4,
        "ticker": "5233.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 3550.0,
        "summary": "国内トップのセメントメーカーの動向を通じ、生コン・土木資材の価格改定や公共投資の勢いを見る指標です。",
        "why_important": "セメント製造は石炭・電力などエネルギーを大量消費するため、燃料高と値上げ交渉の成否が業績と国内建設単価に直結します。",
        "drivers": [
            "一般炭（石炭）の輸入価格と電力コスト",
            "国内の生コンクリート出荷量（都市再開発・インフラ補修）",
            "生コン協同組合やゼネコンとの販売価格改定の浸透度"
        ],
        "winners_losers": {
            "up_happy": "セメントメーカー・生コン業者（燃料高を転嫁し利幅が回復するサイン）",
            "up_sad": "基礎工事・土木工事を手がける建設会社",
            "down_happy": "建設会社（コンクリート調達コストの安定）",
            "down_sad": "セメント・骨材メーカー"
        },
        "history_story": "セメントの主原料である石灰石は、資源の乏しい日本においてほぼ100%国内自給できる数少ない鉱物資源です。明治時代の官営深川セメント製造所から始まり、戦後のダム・高速道路・新幹線建設を支えたほか、近年は廃プラスチックや焼却灰を燃料・原料として再資源化する静脈産業の役割も担っています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E5%A4%AA%E5%B9%B3%E6%B4%8B%E3%82%BB%E3%83%A1%E3%83%B3%E3%83%88",
        "ripple_to": [
            "jp_construction",
            "wti_oil"
        ]
    },
    {
        "id": "jp_nonferrous",
        "name": "国内非鉄・電線指標（住友電工）",
        "short_name": "非鉄・電線",
        "floor": "2F",
        "store": "specialty_materials",
        "category": "電線・非鉄",
        "priority": "normal",
        "importance": 4,
        "ticker": "5802.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 2680.0,
        "summary": "電線・ワイヤーハーネス最大手の動向を通じ、1Fの銅・アルミ価格上昇の国内波及と電力網・データセンター投資を測ります。",
        "why_important": "銅建値の変動が電線・設備資材価格へダイレクトに波及するセクターであり、川上（銅）と川下（国内設備）の橋渡し指標です。",
        "drivers": [
            "国内銅建値（1Fの銅相場×ドル円）の変動",
            "世界の自動車生産台数（ワイヤーハーネス需要）",
            "AIデータセンター向け光ファイバー・超電導・電力ケーブル投資"
        ],
        "winners_losers": {
            "up_happy": "電線・非鉄金属メーカー、光ファイバー・電力インフラ関連企業",
            "up_sad": "電気設備工事会社（サブコン）、ビル・工場建設の発注者",
            "down_happy": "電気設備業者、自動車メーカー",
            "down_sad": "非鉄金属精錬・電線メーカー（在庫評価損リスク）"
        },
        "history_story": "1897年に住友家の別子銅山で産出される銅を加工する伸銅場として創業しました。日本の電信電話網や電力送電網の整備とともに成長し、現在では自動車の神経網であるワイヤーハーネスや光ファイバーで世界トップクラスのシェアを持っています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E4%BD%8F%E5%8F%8B%E9%9B%BB%E6%B0%97%E5%B7%A5%E6%A5%AD",
        "ripple_to": [
            "jp_construction",
            "jp_electric",
            "jp_semi"
        ]
    },
    {
        "id": "jp_chemical",
        "name": "国内化学・塩ビ指標（信越化学）",
        "short_name": "化学・塩ビ",
        "floor": "2F",
        "store": "specialty_materials",
        "category": "化学・樹脂",
        "priority": "normal",
        "importance": 4,
        "ticker": "4063.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 5750.0,
        "summary": "塩化ビニール樹脂（上下水道管・建材）と半導体シリコンウエハーの世界最大手の動向を見る指標です。",
        "why_important": "住宅・インフラ向けの塩ビ需要と、最先端半導体の生産動向という2つの重要な実体経済を同時に映し出します。",
        "drivers": [
            "米国の住宅着工件数（塩化ビニール樹脂の最大用途）",
            "世界の半導体メーカーのシリコンウエハー出荷面積",
            "ナフサ（原油由来）や天然ガスの原料コスト動向"
        ],
        "winners_losers": {
            "up_happy": "総合化学メーカー、半導体素材メーカー",
            "up_sad": "塩ビ管やプラスチック資材を調達する水道・建設業者、パッケージ包装を使う食品・日用品業界",
            "down_happy": "建設設備業者、日用品・食品メーカー",
            "down_sad": "化学素材メーカー"
        },
        "history_story": "1926年に信越窒素肥料として設立され、戦後に塩化ビニール樹脂やシリコーン樹脂、さらに半導体用高純度シリコンウエハーへと事業を拡大。汎用樹脂から最先端半導体材料まで世界首位級を握る日本の素材産業の代表格です。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E4%BF%A1%E8%B6%8A%E5%8C%96%E5%AD%A6%E5%B7%A5%E6%A5%AD",
        "ripple_to": [
            "jp_construction",
            "jp_semi",
            "wti_oil"
        ]
    },
    {
        "id": "jp_trading",
        "name": "国内総合商社指標（三菱商事）",
        "short_name": "総合商社",
        "floor": "2F",
        "store": "supermarket",
        "category": "資源・商社",
        "priority": "high",
        "importance": 5,
        "ticker": "8058.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 2850.0,
        "summary": "エネルギー・金属資源・食料・インフラを世界中で扱う総合商社代表の株価指標です。",
        "why_important": "1Fの資源価格（原油・天然ガス・銅・穀物）と円安の恩恵を最もダイレクトに受ける日本株の代表格です。",
        "drivers": [
            "1Fの国際商品市況（LNG・原料炭・銅・穀物価格の総合的な強さ）",
            "ドル円レート（海外子会社利益の円換算押し上げ効果）",
            "株主還元（増配・自社株買い）や海外著名投資家の動向"
        ],
        "winners_losers": {
            "up_happy": "総合商社の株主・従業員、資源開発パートナー企業",
            "up_sad": "資源高・円安の裏返しで仕入れコストが上がる国内の内需・加工産業",
            "down_happy": "資源価格落ち着き・円高メリットを受ける内需企業",
            "down_sad": "商社株主、資源トレーディング部門"
        },
        "history_story": "幕末の坂本龍馬の海援隊や岩崎彌太郎の九十九商会にルーツを持つ日本独自の業態『総合商社』の筆頭格です。『ラーメンからミサイルまで』と称された貿易仲介から、現在は世界中のガス田・銅鉱山・穀物サイロ・コンビニエンスストアへ直接投資する事業投資会社へと進化しました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E4%B8%89%E8%8F%B1%E5%95%86%E4%BA%8B",
        "ripple_to": [
            "nikkei225",
            "usdjpy",
            "wti_oil"
        ]
    },
    {
        "id": "jp_shipping",
        "name": "国内海運・物流指標（日本郵船）",
        "short_name": "海運・物流",
        "floor": "2F",
        "store": "supermarket",
        "category": "海運・物流",
        "priority": "high",
        "importance": 4,
        "ticker": "9101.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 5120.0,
        "summary": "コンテナ船・ばら積み船・自動車船を運航する海運大手の動向を通じ、国際海上運賃とモノの荷動きを測ります。",
        "why_important": "世界の貿易量や航路の混乱（運賃急騰）を敏感に反映し、輸入品の輸送コスト上昇の先行サインになります。",
        "drivers": [
            "アジア〜北米・欧州間のコンテナ船運賃指数（SCFI等）",
            "鉄鉱石・石炭・穀物を運ぶばら積み船市況（バルチック海運指数）",
            "紅海・パナマ運河などの航路迂回や港湾ストライキによる船腹需給の逼迫"
        ],
        "winners_losers": {
            "up_happy": "海運会社、造船メーカー（船価上昇・新造船発注増）",
            "up_sad": "海外から製品・原料を輸入する小売・製造業（海上輸送コスト増）、消費者",
            "down_happy": "貿易・輸入企業、グローバルに部品を運ぶ製造業",
            "down_sad": "海運会社（運賃下落による利益縮小）"
        },
        "history_story": "1885年に郵便汽船三菱会社と共同運輸会社の合併により誕生した日本最大の海運会社です。貿易量の99%以上を海に頼る日本経済の生命線であり、2021〜2022年のサプライチェーン混乱期にはコンテナ運賃高騰により空前の過去最高益を記録しました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC%E9%83%B5%E8%88%B9",
        "ripple_to": [
            "jp_trading",
            "jp_steel",
            "wheat"
        ]
    },
    {
        "id": "jp_electric",
        "name": "国内電力指標（東京電力HD）",
        "short_name": "国内電力",
        "floor": "2F",
        "store": "specialty_energy",
        "category": "電力・インフラ",
        "priority": "normal",
        "importance": 4,
        "ticker": "9501.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 640.0,
        "summary": "首都圏の電力供給を担う電力大手の動向を通じ、燃料費調整・原発再稼働・データセンター電力需要を映します。",
        "why_important": "1Fの天然ガス・原油・ドル円の上昇は燃料費負担増となり、逆に燃料安・円高や料金改定は追い風になる逆相関の観察対象です。",
        "drivers": [
            "1FのLNG（天然ガス）・石炭・原油の輸入価格とドル円レート",
            "原子力発電所の再稼働審査・稼働状況",
            "AIデータセンターや半導体工場の増設による電力需要の拡大"
        ],
        "winners_losers": {
            "up_happy": "電力会社・発電事業者、送配電・重電設備メーカー（収益改善・投資拡大のサイン）",
            "up_sad": "電気料金値上げ負担が増える製造業（鉄鋼・化学・半導体）と一般家庭",
            "down_happy": "電気代が落ち着く工場・オフィス・一般家計",
            "down_sad": "燃料高・料金据え置き等で逆ざやに陥る電力会社"
        },
        "history_story": "1951年の電気事業再編成により設立された日本最大の電力会社です。2011年の東日本大震災・福島第一原発事故を経て、火力発電への依存度上昇と2016年の電力小売全面自由化という大きな構造変化の中で、脱炭素電源と安定供給の両立が問われています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E6%9D%B1%E4%BA%AC%E9%9B%BB%E5%8A%9B%E3%83%9B%E3%83%BC%E3%83%AB%E3%83%87%E3%82%A3%E3%83%B3%E3%82%B0%E3%82%B9",
        "ripple_to": [
            "nat_gas",
            "jp_semi"
        ]
    },
    {
        "id": "jp_oil",
        "name": "国内石油元売指標（ENEOS HD）",
        "short_name": "石油元売",
        "floor": "2F",
        "store": "specialty_energy",
        "category": "石油精製",
        "priority": "normal",
        "importance": 4,
        "ticker": "5020.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 795.0,
        "summary": "国内最大の石油元売企業の株価指標。ガソリン・軽油・ナフサの精製マージンと在庫評価損益を映します。",
        "why_important": "原油高・円安局面では保有在庫の評価益が膨らみやすく、国内の燃料油供給体制や補助金政策の影響も反映します。",
        "drivers": [
            "原油価格の急騰・急落に伴う『在庫評価損益』の発生",
            "国内のガソリン・軽油・ジェット燃料の精製マージン",
            "政府の燃料油価格激変緩和補助金や脱炭素（SAF・水素）投資"
        ],
        "winners_losers": {
            "up_happy": "石油元売企業、海外油田開発部門",
            "up_sad": "精製マージン悪化時の元売各社、ガソリン・軽油消費者",
            "down_happy": "燃料調達コストが下がる運輸・航空業界とドライバー",
            "down_sad": "原油急落時に巨額の在庫評価損を抱える石油元売企業"
        },
        "history_story": "1888年創業の日本石油を源流とし、新日本石油・ジャパンエナジー・東燃ゼネラル石油などの大型統合を経て誕生した国内シェア約5割の最大手元売です。人口減少による国内ガソリン需要の長期減少を見据え、再生可能エネルギーや次世代燃料への転換を進めています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/ENEOS%E3%83%9B%E3%83%BC%E3%83%AB%E3%83%87%E3%82%A3%E3%83%B3%E3%82%B0%E3%82%B9",
        "ripple_to": [
            "wti_oil",
            "rbob_gas",
            "jp_chemical"
        ]
    },
    {
        "id": "jp_bank",
        "name": "国内銀行・金利指標（三菱UFJ FG）",
        "short_name": "メガバンク・金利",
        "floor": "2F",
        "store": "supermarket",
        "category": "金融・金利",
        "priority": "high",
        "importance": 5,
        "ticker": "8306.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 1720.0,
        "summary": "国内最大のメガバンクグループの株価指標。日銀の利上げ観測や国内長期金利の上昇に最も敏感に反応します。",
        "why_important": "『金利のある世界』への移行度を測る最も分かりやすい指標で、住宅ローン金利や企業の借入環境の変化を先取りします。",
        "drivers": [
            "日銀の政策金利引き上げ（利上げ）観測と10年国債利回り",
            "米国の金利動向と海外貸出業務の採算",
            "国内企業のM&A・設備投資向け資金需要と株主還元"
        ],
        "winners_losers": {
            "up_happy": "メガバンク・地方銀行、預金利息が増える個人預金者、保険会社（利ザヤ・運用利回り改善）",
            "up_sad": "変動型住宅ローンを借りている世帯、借入金が多い不動産業・中小企業",
            "down_happy": "低金利で住宅ローンや事業資金を借りたい個人・企業",
            "down_sad": "利ザヤ縮小が意識される銀行・金融機関"
        },
        "history_story": "三菱銀行・東京銀行・三和銀行・東海銀行という日本を代表する都市銀行が2000年代の金融再編で統合して誕生しました。長らく続いた日銀のゼロ金利・マイナス金利政策の下で苦戦しましたが、2024年のマイナス金利解除を機に『金利ある世界』の主役として大きく見直されました。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E4%B8%89%E8%8F%B1UFJ%E3%83%95%E3%82%A3%E3%83%8A%E3%83%B3%E3%82%B7%E3%83%A3%E3%83%AB%E3%83%BB%E3%82%B0%E3%83%AB%E3%83%BC%E3%83%97",
        "ripple_to": [
            "usdjpy",
            "j_reit",
            "nikkei225"
        ]
    },
    {
        "id": "jp_food",
        "name": "国内食品指標（味の素）",
        "short_name": "国内食品",
        "floor": "2F",
        "store": "specialty_food",
        "category": "食品・消費",
        "priority": "normal",
        "importance": 3,
        "ticker": "2802.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 6150.0,
        "summary": "調味料・冷凍食品・アミノ酸大手の動向を通じ、国内スーパー店頭の値上げ浸透と消費者の買い控えを測ります。",
        "why_important": "1Fの穀物・砂糖・エネルギーといった原料コスト高を、ブランド力で小売価格に転嫁できているかを見る川下指標です。",
        "drivers": [
            "1Fの穀物（小麦・コーン・大豆）・砂糖・包装資材コスト",
            "国内スーパーでの値上げ浸透度と消費者の実質賃金・節約志向",
            "海外調味料事業や半導体向け絶縁フィルム（ABF）の成長"
        ],
        "winners_losers": {
            "up_happy": "ブランド力と価格転嫁力を持つ大手食品メーカー",
            "up_sad": "値上げで家計の食費負担が増える一般消費者",
            "down_happy": "原料安で買いやすくなる消費者（デフレ・特売局面）",
            "down_sad": "原料高を製品価格に転嫁できず減益に陥る中小食品メーカー"
        },
        "history_story": "1908年に池田菊苗博士が昆布のうま味成分（グルタミン酸）を発見し、翌1909年に商品化したことから始まった日本を代表する食品・アミノ酸企業です。現在では世界中の食卓の調味料に加え、パソコンやサーバーのCPUに使われる半導体絶縁フィルムでも世界シェアの大半を握っています。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E5%91%B3%E3%81%AE%E7%B4%A0",
        "ripple_to": [
            "wheat",
            "corn",
            "soybean"
        ]
    },
    {
        "id": "jp_semi",
        "name": "国内半導体装置指標（東京エレクトロン）",
        "short_name": "半導体装置",
        "floor": "2F",
        "store": "supermarket",
        "category": "半導体・ハイテク",
        "priority": "high",
        "importance": 5,
        "ticker": "8035.T",
        "currency": "JPY",
        "scale": 1.0,
        "unit_factor": 1.0,
        "unit_label": "円",
        "raw_unit_label": "JPY",
        "sample_base": 23400.0,
        "summary": "世界有数の半導体製造装置メーカーの株価指標。AI投資や世界の半導体設備投資サイクルを映します。",
        "why_important": "日経平均への寄与度が極めて大きく、世界的なAI・データセンター建設ブーム（銅や電力の需要増とも連動）の主役です。",
        "drivers": [
            "生成AIサーバー向けの先端ロジック・広帯域メモリ（HBM）投資",
            "米国・台湾・韓国・中国の半導体ファウンドリの設備投資計画",
            "米中ハイテク規制の動向とシリコンサイクルの波"
        ],
        "winners_losers": {
            "up_happy": "半導体製造装置・素材メーカー、九州・東北などの半導体工場誘致地域",
            "up_sad": "先端半導体不足で調達価格が上がるPC・スマホ・自動車メーカー",
            "down_happy": "デバイス調達コストが下がる最終製品メーカー",
            "down_sad": "半導体関連株、日経平均株価全体（寄与度が大きいため指数も下押し）"
        },
        "history_story": "1963年にTBS（東京放送）の出資を受けて設立されたエレクトロニクス専門商社からスタートし、半導体製造装置メーカーへと転身して世界トップクラスの地位を築きました。スマートフォンから生成AIまで、現代のデジタル社会を物理的に作り出す『マザーマシン』の象徴です。",
        "wiki_url": "https://ja.wikipedia.org/wiki/%E6%9D%B1%E4%BA%AC%E3%82%A8%E3%83%AC%E3%82%AF%E3%83%88%E3%83%AD%E3%83%B3",
        "ripple_to": [
            "nikkei225",
            "copper",
            "jp_electric"
        ]
    }
]

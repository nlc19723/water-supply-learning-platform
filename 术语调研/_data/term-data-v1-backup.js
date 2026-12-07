/* ================================================================
   供水学习平台 · 术语解释库（单一数据源）
   ----------------------------------------------------------------
   全局变量：window.TERM_DICT
   被 term.html（独立词典页）与 app.js（课程正文 / 材料卡完整说明
   内嵌标注）共用。一处维护，三处生效。

   字段：
     id       唯一标识
     t        术语主名（显示用）
     cat      分类
     en       英文全称 / 原文
     origin   缩写或术语的来源、由来（用户重点要求）
     def      规范定义
     plain    通俗解释（一线白话）
     std      关联标准（有则填）
     aliases  别名 / 搜索命中词
     mark     允许在正文内嵌标注的命中词（空=仅在词典页可查，避免误伤短词）
     matKw    关联材料卡搜索关键词
     level    A=多来源权威实证；B=行业通用/厂商资料复核

   数据准确性：缩写全称与来源经联网交叉核准（ISO 6708 / 7268、
   GB/T 13663、GB/T 9124.1-2019 等）；标准号取自平台材料/课程数据。
   状态为"依据现行标准与行业资料复核整理"，非培训中心正式签核。
   ================================================================ */
(function(){
  var entries=[

    /* ==================== 缩写代号 ==================== */
    {id:"DN",t:"DN · 公称直径/公称尺寸",cat:"缩写代号",en:"Diameter Nominal (nominal diameter)",
     origin:"DN 取自 Diameter Nominal，由国际标准化组织在 ISO 6708 中确立，是公制管路元件的尺寸代号；欧洲及我国等公制体系广泛使用，对应北美 NPS（英制）。",
     def:"用于管道元件尺寸标识的字母数字代号，由字母 DN 后接一个无量纲数字组成，该数字与以毫米计的实际内径或外径近似对应，本身不是实测尺寸。",
     plain:"管子的『号码牌』，不是量出来的真实内径。DN100 只是一个名义口径，具体外径要看是钢管还是 PE 管。",
     std:"ISO 6708；GB/T 1047",
     aliases:["公称直径","公称尺寸","公称通径","nominal diameter"],
     mark:["公称直径","公称尺寸","DN"],matKw:"",level:"A"},

    {id:"PN",t:"PN · 公称压力",cat:"缩写代号",en:"Pressure Nominal (法语 Pression Nominale)",
     origin:"PN 源自法语 Pression Nominale（公称压力），由 ISO 7268 定义，欧洲与我国标准体系通用；数字代表以 bar 计的耐压等级。",
     def:"管材、管件、阀门承压能力的等级代号，由字母 PN 后接数字组成。PN10 表示公称压力 1.0MPa（约 10 bar），PN16 表示 1.6MPa。",
     plain:"管子的『耐压等级』。PN16 比 PN10 更耐压，数字越大越能扛水压。注意 PN 数字约等于 MPa×10。",
     std:"ISO 7268；GB/T 9124.1-2019",
     aliases:["公称压力","压力等级","nominal pressure"],
     mark:["公称压力","PN10","PN16","PN"],matKw:"",level:"A"},

    {id:"DE",t:"de / De · 外径",cat:"缩写代号",en:"outside diameter (de)",
     origin:"de 是外径（external/outside diameter）的小写标注，塑料管标准中惯用小写 de 与壁厚 e 配对（SDR=de/e）。",
     def:"塑料管材标注的公称外径。GB/T 13663 发布后，PE 管的 DN 与 de 统一为指外径，即 DN200 与 de200 均指外径 200mm。",
     plain:"管子的实际外圈直径。PE 管说 DN 其实就是说外径，别再当成内径了。",
     std:"GB/T 13663",
     aliases:["外径","公称外径","de","De"],
     mark:["公称外径"],matKw:"",level:"A"},

    {id:"PE",t:"PE · 聚乙烯",cat:"缩写代号",en:"Polyethylene",
     origin:"PE 为 Polyethylene（聚乙烯）缩写，是供水管最常用的塑料材质；按密度分为 HDPE、LDPE、LLDPE。",
     def:"由乙烯聚合而成的热塑性塑料，无毒、耐腐蚀、柔韧性好，是给水管道主力材料之一。",
     plain:"常见的塑料管材质，就是聚乙烯。给水用的多是高密度聚乙烯 HDPE。",
     std:"GB/T 13663",
     aliases:["聚乙烯","PE管"],
     mark:[],matKw:"PE管",level:"A"},

    {id:"HDPE",t:"HDPE · 高密度聚乙烯",cat:"缩写代号",en:"High Density Polyethylene",
     origin:"HDPE = High Density Polyethylene，俗称低压聚乙烯，密度高、强度好，是给水 PE 管的主流料。",
     def:"密度较高（约 0.94-0.97 g/cm³）的聚乙烯，强度、耐温、耐环境应力开裂性能优于 LDPE，适合压力给水管道。",
     plain:"『硬实版』聚乙烯，给水 PE 管基本都是它，耐压、耐老化。",
     std:"GB/T 13663",aliases:["高密度聚乙烯","低压聚乙烯"],mark:[],matKw:"PE管",level:"A"},

    {id:"LDPE",t:"LDPE · 低密度聚乙烯",cat:"缩写代号",en:"Low Density Polyethylene",
     origin:"LDPE = Low Density Polyethylene，俗称高压聚乙烯，密度低、材质软，多用于薄膜。",
     def:"密度较低、分子支链多的聚乙烯，柔软透明，多用于塑料袋、农膜，一般不用于压力给水管。",
     plain:"『软版』聚乙烯，做膜和袋子多，压力管不用它。",
     std:"",aliases:["低密度聚乙烯","高压聚乙烯"],mark:[],matKw:"",level:"A"},

    {id:"PE100",t:"PE80 / PE100 · 材料等级",cat:"缩写代号",en:"PE material grade (by MRS)",
     origin:"PE100、PE80 中的数字是聚乙烯原料最小要求强度 MRS 圆整后×10 的分级数：MRS=10.0MPa→PE100，MRS=8.0MPa→PE80。",
     def:"按长期静液压强度对 PE 原料的分级。PE100 比 PE80 强度高，同口径下可用更薄壁厚或承受更高压力。",
     plain:"PE 料的『强度等级』，100 比 80 强。同样口径，PE100 管子能更薄或更耐压。",
     std:"GB/T 18252；GB/T 13663",aliases:["PE80","PE100级","材料分级"],mark:["PE100","PE80"],matKw:"PE管",level:"A"},

    {id:"MRS",t:"MRS · 最小要求强度",cat:"缩写代号",en:"Minimum Required Strength",
     origin:"MRS = Minimum Required Strength，按 GB/T 18252 由 20℃、50 年、97.5% 置信下限的静液压强度 σLPL 圆整得到。",
     def:"聚乙烯材料在 20℃、50 年使用寿命下允许的最小长期静液压强度，单位 MPa，是 PE 材料分级（PE80/PE100）的依据。",
     plain:"塑料管『用 50 年后还能扛多少压力』的底线值，PE 等级就是按它算出来的。",
     std:"GB/T 18252",aliases:["最小要求强度"],mark:[],matKw:"",level:"A"},

    {id:"SDR",t:"SDR · 标准尺寸比",cat:"缩写代号",en:"Standard Dimension Ratio",
     origin:"SDR = Standard Dimension Ratio（标准尺寸比/径壁比），定义为公称外径 de 与公称壁厚 e 之比，即 SDR=de/e。",
     def:"管材公称外径与公称壁厚的比值。SDR 越小管壁越厚、承压越高：PE100 中 SDR11 约 PN16，SDR17 约 PN10。",
     plain:"管子『粗细和厚度的比例数』。数字越小壁越厚越耐压，SDR11 比 SDR17 厚实。",
     std:"GB/T 13663",aliases:["标准尺寸比","径壁比","标准尺寸率"],
     mark:["标准尺寸比","SDR11","SDR17","SDR"],matKw:"PE管",level:"A"},

    {id:"MOP",t:"MOP · 最大工作压力",cat:"缩写代号",en:"Maximum Operating Pressure",
     origin:"MOP = Maximum Operating Pressure，指管道系统允许长期连续使用的最大有效压力。",
     def:"管道在规定使用条件下允许持续承受的最大流体工作压力，单位 MPa。",
     plain:"这根管子平时最高能长期顶住多少水压。",
     std:"",aliases:["最大工作压力"],mark:[],matKw:"",level:"A"},

    {id:"MPa",t:"MPa · 兆帕",cat:"缩写代号",en:"megapascal",
     origin:"MPa（兆帕）是国际单位制压强单位，1MPa=10⁶Pa，工程上俗称『10 公斤压力』约等于 1MPa。",
     def:"压强单位，1MPa=1000000Pa≈10 bar。给水中 PN10≈1.0MPa，PN16≈1.6MPa。",
     plain:"压力单位，1MPa 差不多就是俗称的『10 公斤压力』。",
     std:"",aliases:["兆帕","压力单位"],mark:[],matKw:"",level:"A"},

    /* ==================== 连接与密封 ==================== */
    {id:"PL",t:"PL · 板式平焊法兰",cat:"连接与密封",en:"plate flange (slip-on plate)",
     origin:"法兰类型代号，PL=Plate（板式），管子插入法兰内孔、在外缘焊接，是结构最简单、成本最低的法兰。",
     def:"板式平焊法兰：法兰内孔套入管端后，在管子与法兰接触的内外缘施焊固定。多用于低压常温场合。",
     plain:"最普通的法兰，把管子插进去上下焊一圈，便宜，适合低压水管。",
     std:"GB/T 9124.1-2019",aliases:["板式平焊法兰","平焊法兰"],
     mark:["板式平焊法兰"],matKw:"钢法兰",level:"A"},

    {id:"SO",t:"SO · 带颈平焊法兰",cat:"连接与密封",en:"slip-on welding neck flange",
     origin:"SO = Slip On，指管子套入带颈法兰孔后焊接，颈部提高刚性，介于板式平焊与对焊之间。",
     def:"带颈平焊法兰：有短颈增强刚性，管子插入后与法兰内孔焊接，焊接强度高于板式平焊。",
     plain:"比普通平焊多了个『脖子』，更结实一点。",
     std:"GB/T 9124.1-2019",aliases:["带颈平焊法兰"],mark:[],matKw:"钢法兰",level:"A"},

    {id:"WN",t:"WN · 带颈对焊法兰",cat:"连接与密封",en:"welding neck flange",
     origin:"WN = Weld Neck，法兰带颈、颈部与管子对焊（对接焊），受力最合理，用于高压高温重要场合。",
     def:"带颈对焊法兰：法兰颈与管子端部做对接焊，焊接接头可无损检测，刚性好、承压高，用于高压、重要管线。",
     plain:"最『正规』的法兰，脖子和管子对焊，能扛高压，重要管道用它。",
     std:"GB/T 9124.1-2019",aliases:["带颈对焊法兰","对焊法兰"],mark:[],matKw:"钢法兰",level:"A"},

    {id:"BL",t:"BL · 法兰盖（盲板）",cat:"连接与密封",en:"blind flange (blank)",
     origin:"BL = Blind（盲），即无中心孔的法兰，用于封闭管道端头，也叫法兰盖、盲板。",
     def:"不带中心孔、用于封堵管道末端或预留接口的法兰，检修、试压时作隔离用。",
     plain:"实心无孔的法兰，用来把管口『堵死』，检修隔离用。",
     std:"GB/T 9124.1-2019",aliases:["法兰盖","盲板"],mark:[],matKw:"钢法兰",level:"A"},

    {id:"FLANGE_K",t:"K/PCD · 螺栓孔中心圆直径",cat:"连接与密封",en:"bolt circle diameter / pitch circle diameter",
     origin:"K 是国标法兰表中螺栓孔中心圆直径代号；PCD（Pitch Circle Diameter）是其在机械/英制体系中的通用叫法，指各螺栓孔中心连成的圆。",
     def:"穿过所有螺栓孔中心的假想圆直径，决定螺栓能否对穿装配，是法兰互换的关键尺寸。",
     plain:"螺栓孔围成的那个圆的直径——换法兰必须对得上这个尺寸，不然螺栓穿不进去。",
     std:"GB/T 9124.1-2019",aliases:["螺栓孔中心圆","孔中心圆","PCD","分度圆"],
     mark:["螺栓孔中心圆","孔距"],matKw:"钢法兰",level:"A"},

    {id:"RF",t:"RF/FF · 密封面型式",cat:"连接与密封",en:"raised face / flat face",
     origin:"RF=Raised Face（突面），FF=Flat Face（平面），MFM=凹凸面，TG=榫槽面，RJ=环连接面，均为法兰密封面代号。",
     def:"法兰上实际贴合垫片的接触面形状。突面 RF 最常用；平面 FF 多用于铸铁、非金属法兰；凹凸面/榫槽面密封性更强。",
     plain:"法兰中间『压垫片那一面』的样式，突起的（RF）最常见，两片法兰必须配对。",
     std:"GB/T 9124.1-2019",aliases:["突面","平面","密封面","MFM","榫槽面"],
     mark:["密封面"],matKw:"",level:"A"},

    {id:"GASKET",t:"垫片 · 法兰密封垫",cat:"连接与密封",en:"gasket",
     origin:"垫片（gasket）夹在两片法兰密封面之间，靠螺栓压紧填满微观凹凸实现密封。",
     def:"置于两法兰密封面之间、经压紧后填塞间隙防止介质泄漏的密封件，常见材质为橡胶、石棉橡胶、缠绕垫。",
     plain:"夹在两片法兰中间的『密封圈』，螺栓一压紧就不漏水了。",
     std:"GB/T 9126.1-2023",aliases:["法兰垫片","密封垫","胶垫"],
     mark:["垫片"],matKw:"胶垫",level:"A"},

    {id:"RUBBER_SEAL",t:"橡胶圈 · 承插密封圈",cat:"连接与密封",en:"rubber ring / gasket",
     origin:"承插式柔性接口靠橡胶密封圈压紧止水，材质多为 EPDM（三元乙丙）。",
     def:"安装在承插口沟槽内、被插口压缩后形成柔性密封的弹性圈，允许微量位移而不漏水。",
     plain:"套在承口里的『橡皮圈』，管子插进去压紧就密封，还能轻微活动不漏。",
     std:"GB/T 21873",aliases:["密封圈","承插密封圈","O型圈"],
     mark:["橡胶圈"],matKw:"橡胶圈",level:"A"},

    {id:"EPDM",t:"EPDM · 三元乙丙橡胶",cat:"连接与密封",en:"Ethylene Propylene Diene Monomer",
     origin:"EPDM = 三元乙丙橡胶，由乙烯、丙烯、二烯烃共聚，耐候、耐臭氧、耐水老化性能优异。",
     def:"给水领域最常用的密封橡胶材质，无毒、耐老化、耐高低温，用于管道密封圈、阀座软密封。",
     plain:"给水密封圈最常用的『好橡胶』，日晒水泡不易老化开裂。",
     std:"GB/T 21873",aliases:["三元乙丙","乙丙橡胶"],mark:[],matKw:"",level:"A"},

    {id:"NBR",t:"NBR · 丁腈橡胶",cat:"连接与密封",en:"Nitrile Butadiene Rubber",
     origin:"NBR = 丁腈橡胶，因含丙烯腈而耐油性好，但不耐臭氧老化，多用于油介质密封。",
     def:"耐油、耐磨的密封橡胶，用于燃油、液压油场合；给水领域的应用少于 EPDM。",
     plain:"『耐油橡胶』，给水领域不如 EPDM 常用，多用于油路密封。",
     std:"",aliases:["丁腈橡胶"],mark:[],matKw:"",level:"A"},

    {id:"PTFE",t:"PTFE · 聚四氟乙烯",cat:"连接与密封",en:"Polytetrafluoroethylene",
     origin:"PTFE = 聚四氟乙烯，俗称『塑料王』（特氟龙），化学稳定、摩擦系数极低、耐温范围宽。",
     def:"耐腐蚀、不粘、耐高低温的氟塑料，用于生料带、密封垫、阀门衬里。",
     plain:"就是『生料带』那个材料，滑、耐腐蚀、不怕热水。",
     std:"",aliases:["聚四氟乙烯","四氟","特氟龙"],mark:[],matKw:"生料带",level:"A"},

    {id:"HOTMELT",t:"热熔连接",cat:"连接与密封",en:"butt fusion / heat fusion",
     origin:"PE 管主要连接方式之一，用加热板把管端熔融后加压对拼，冷却后形成一体接头。",
     def:"用专用热熔机将 PE 管材、管件端面加热至熔融，再加压贴合、保压冷却，使两件熔为一体的连接方法。",
     plain:"用热熔机把管口『烫化』再压在一起，冷了就连成一根，几乎不会从接口漏。",
     std:"GB/T 13663",aliases:["热熔","热熔对接","对焊"],mark:["热熔"],matKw:"PE管",level:"A"},

    {id:"ELECTROFUSION",t:"电熔连接",cat:"连接与密封",en:"electrofusion",
     origin:"电熔管件内埋电阻丝，通电发热使管件与管材熔接，常用于不方便热熔对接的抢修和狭窄空间。",
     def:"预埋电热丝的电熔管件套在管材外，通电加热使接触面熔融结合的连接方式，接头质量稳定。",
     plain:"管件里藏了电热丝，通电『烫熟』接上，抢修和窄地方好用，就是管件贵。",
     std:"GB/T 13663",aliases:["电熔","电熔连接"],mark:["电熔"],matKw:"PE管",level:"A"},

    {id:"SOCKET",t:"承插连接",cat:"连接与密封",en:"socket joint",
     origin:"承插连接（承口+插口）是铸铁管、PVC 管的传统柔性接口形式，靠橡胶圈或捻口密封。",
     def:"一端为承口（喇叭口）、另一端为插口，插口插入承口后靠橡胶圈或填料密封的连接方式。",
     plain:"一根管子有个『大喇叭口』，另一根插进去、塞橡胶圈密封，接口能轻微活动。",
     std:"",aliases:["承插","承插接口","承口","插口"],
     mark:["承插","承口","插口"],matKw:"",level:"A"},

    {id:"GROOVE",t:"沟槽连接",cat:"连接与密封",en:"grooved coupling",
     origin:"沟槽（卡箍）连接由 fire 消防管道推广，管端滚压凹槽后用卡箍抱紧密封，安装快捷。",
     def:"在管端滚压环形沟槽，用两半式卡箍抱住沟槽、内衬橡胶圈密封的可拆连接方式。",
     plain:"管头压一道槽，用两个半圆『抱箍』一夹就密封，装拆快，消防管常用。",
     std:"",aliases:["沟槽","卡箍","沟槽卡箍"],mark:["沟槽","卡箍"],matKw:"卡箍",level:"A"},

    {id:"THREAD",t:"丝接 · 螺纹连接",cat:"连接与密封",en:"threaded joint",
     origin:"丝接靠内外螺纹旋紧连接，密封多配合生料带或密封胶，常见于小口径镀锌钢管。",
     def:"通过管子与管件上的螺旋牙（螺纹）互相旋紧实现连接与密封的方式，属可拆连接。",
     plain:"像拧螺丝一样把管子拧进去，缠上生料带防漏，小管子常用。",
     std:"GB/T 7306.1-2000",aliases:["丝接","螺纹","螺纹连接","丝扣"],
     mark:["丝接","螺纹"],matKw:"生料带",level:"A"},

    /* ==================== 尺寸与压力术语 ==================== */
    {id:"WATERHAMMER",t:"水锤",cat:"尺寸与压力",en:"water hammer",
     origin:"水锤（water hammer）指阀门骤然关闭时水流动量骤变产生的压力冲击波，会发出『咚』声并可能震裂管道。",
     def:"管道中流速突然改变（如快速关阀、停泵）引起压力大幅波动的瞬变现象，峰值可远超正常工作压力。",
     plain:"猛关水龙头时管道『咚』一声，那股冲击力就是水锤，猛了能把管子震裂。缓闭阀就是防它的。",
     std:"",aliases:["水击","水锤效应"],mark:["水锤"],matKw:"",level:"A"},

    {id:"AIRLOCK",t:"气阻",cat:"尺寸与压力",en:"air lock / air binding",
     origin:"气阻是管内积存空气形成气囊，占据过流断面、阻碍水流，常见于管路高点。",
     def:"管道局部积聚气体形成气塞，减小有效过流断面、增加流阻，导致流量下降或断流的现象。",
     plain:"管子里卡了个『气泡』挡着水走，出水变小甚至断流，高点要装排气阀。",
     std:"",aliases:["气囊","气塞"],mark:["气阻"],matKw:"",level:"A"},

    {id:"BACKFLOW",t:"倒流",cat:"尺寸与压力",en:"backflow",
     origin:"倒流指管道内水反向流动，一旦与污染源连通会污染上游自来水，需装止回阀/倒流防止器。",
     def:"供水系统中水流方向与正常相反的现象，可能因压力变化产生，会把下游污染水带回上游管网。",
     plain:"水『倒着流』，可能把脏水带回干净水管，所以装止回阀/倒流防止器挡住。",
     std:"",aliases:["回流","倒流防止"],mark:["倒流"],matKw:"",level:"A"},

    {id:"PRESSURELOSS",t:"压损 / 流阻",cat:"尺寸与压力",en:"pressure loss / flow resistance",
     origin:"水流经管件、阀门时因摩擦和局部阻力产生压力降低，称为压损（压力损失）或流阻。",
     def:"流体通过管道部件时因沿程摩擦与局部阻力造成的压力降低，弯头、阀门越多压损越大。",
     plain:"水经过弯头阀门会被『磨掉』一些压力，管件越多、水越小，这就是压损。",
     std:"",aliases:["压力损失","阻力","流阻","压降"],
     mark:["压损","流阻"],matKw:"",level:"A"},

    {id:"VACUUM",t:"真空",cat:"尺寸与压力",en:"vacuum",
     origin:"当管内压力低于大气压即为负压/真空，塑料管刚度不足时可能被大气压压瘪。",
     def:"管内绝对压力低于当地大气压的状态，常因排水虹吸或水泵抽吸产生，可能导致管道吸瘪。",
     plain:"管里压力比外面大气还低，形成『负压』，塑料管可能被外压吸瘪。",
     std:"",aliases:["负压","真空度"],mark:["真空"],matKw:"",level:"A"},

    {id:"BEARING",t:"承压",cat:"尺寸与压力",en:"pressure bearing",
     origin:"承压指管材、阀门承受内压的能力，是公称压力 PN 的核心含义。",
     def:"管道元件在规定温度下承受内部水压而不破坏、不渗漏的能力。",
     plain:"管子能扛住多少水压而不炸不漏。",
     std:"",aliases:["耐压","承压能力"],mark:["承压"],matKw:"",level:"A"},

    /* ==================== 管材与材料 ==================== */
    {id:"DI",t:"球墨铸铁",cat:"管材与材料",en:"ductile iron",
     origin:"球墨铸铁经球化处理使石墨呈球状，强度和韧性远高于普通灰铸铁，是供水干管主力材质。",
     def:"在铸铁中加入球化剂使石墨球化得到的高强韧性铸铁，抗拉强度高、延伸率好，广泛用于供水管道和井盖。",
     plain:"『加强版铸铁』，又结实又有韧性，供水主管和井盖大多用它。",
     std:"GB/T 13295",aliases:["球铁","球墨管"],mark:["球墨铸铁"],matKw:"球墨铸铁管",level:"A"},

    {id:"PPR",t:"PPR · 无规共聚聚丙烯",cat:"管材与材料",en:"polypropylene random copolymer",
     origin:"PPR（PP-R）= 无规共聚聚丙烯，将乙烯无规共聚入聚丙烯改善低温韧性，多用于建筑冷热水管。",
     def:"无规共聚聚丙烯管，耐热、无毒、可热熔连接，常用于室内给水和采暖管道。",
     plain:"家装常用的白色/绿色塑料管，耐热可热熔，走室内冷热水。",
     std:"GB/T 18742.2-2017",aliases:["PP-R","无规共聚聚丙烯","PPR管"],
     mark:["PPR"],matKw:"PPR管",level:"A"},

    {id:"PVC_U",t:"PVC-U · 硬聚氯乙烯",cat:"管材与材料",en:"unplasticized polyvinyl chloride",
     origin:"PVC-U（UPVC）= 未增塑聚氯乙烯，即硬质 PVC，不加增塑剂，刚性好，用于排水和给水。",
     def:"硬质聚氯乙烯管材，耐腐蚀、价格低、刚性好，用于建筑排水、市政给水（部分）等。",
     plain:"常见的硬塑料管，便宜耐腐蚀，排水管多是它。",
     std:"",aliases:["UPVC","硬聚氯乙烯","PVC"],mark:[],matKw:"",level:"A"},

    {id:"STEEL_PIPE",t:"钢管 · 焊接钢管",cat:"管材与材料",en:"welded steel pipe",
     origin:"供水用钢管按焊缝分为直缝焊管和螺旋缝焊管，强度高、承压好，大口径输水常用。",
     def:"以钢板或钢带卷制焊接成型的管材，分直缝、螺旋缝；强度高、可承受较高压力，需做内外防腐。",
     plain:"钢铁管子，结实耐压，大口径输水主管常用，但要注意防锈防腐。",
     std:"GB/T 3091-2025；GB/T 9711",aliases:["直缝钢管","螺旋钢管","焊接钢管"],
     mark:[],matKw:"钢管",level:"A"},

    {id:"LINED_STEEL",t:"衬塑钢管",cat:"管材与材料",en:"plastic-lined steel pipe",
     origin:"衬塑＝钢管内壁衬一层塑料（如 PE、PO），兼得钢管强度与塑料耐腐蚀、不结垢优点。",
     def:"在钢管内壁衬覆塑料层形成的复合管，内壁光滑不结垢、耐腐蚀，外部保持钢管强度。",
     plain:"钢管里面『镀』了一层塑料，外面结实里面不生锈不结垢。",
     std:"CJ/T 136",aliases:["钢塑复合","衬塑","钢塑管"],
     mark:["衬塑"],matKw:"衬塑钢管",level:"A"},

    {id:"GALVANIZED",t:"镀锌钢管",cat:"管材与材料",en:"galvanized steel pipe",
     origin:"镀锌＝在钢管表面镀锌层防锈，分热浸镀锌和电镀锌，曾是建筑给水主流管材。",
     def:"表面镀有锌层的焊接钢管，锌层起牺牲阳极保护作用，延缓锈蚀。",
     plain:"钢管表面镀一层锌防锈，老房子给水常见，现已逐步被塑料管替代。",
     std:"GB/T 3091-2025",aliases:["镀锌管"],mark:["镀锌"],matKw:"镀锌钢管",level:"A"},

    {id:"DUCTILE_MAT",t:"柔性 / 柔韧性",cat:"管材与材料",en:"flexibility",
     origin:"柔韧性指管材受力弯曲而不断裂的能力，PE 管、橡胶接头柔韧性好，可适应地基沉降。",
     def:"材料或管材在外力作用下发生弯曲变形而不破坏的能力，柔韧性好的管道抗震、抗沉降性能佳。",
     plain:"管子能弯而不断的能力，PE 管柔韧，地基有点沉降也不容易裂。",
     std:"",aliases:["柔韧","柔性"],mark:["柔韧性","柔韧"],matKw:"",level:"A"},

    /* ==================== 阀门与功能 ==================== */
    {id:"GATE_VALVE",t:"闸阀",cat:"阀门与功能",en:"gate valve",
     origin:"闸阀靠闸板垂直升降启闭，全开时流阻小，适合作截断用，不宜用于节流调节。",
     def:"启闭件（闸板）沿通道轴线垂直方向移动的阀门，用于接通或截断介质流，全开时几乎无流阻。",
     plain:"靠一块板上下滑动开关的阀，全开全关好用，别拿它调水量（会冲坏）。",
     std:"GB/T 12232-2025",aliases:["闸板阀"],mark:["闸阀"],matKw:"闸阀",level:"A"},

    {id:"BUTTERFLY",t:"蝶阀",cat:"阀门与功能",en:"butterfly valve",
     origin:"蝶阀启闭件是绕轴旋转的蝶板，旋转 90° 即开关，结构短小、启闭快，大口径常用。",
     def:"以圆盘形蝶板为启闭件、绕阀杆旋转 90° 完成开关的阀门，结构紧凑、操作轻便。",
     plain:"中间一个圆盘转 90 度就开关的阀，轻巧、大管子常用。",
     std:"GB/T 12238-2008",aliases:["蝶形阀","中线蝶阀"],mark:["蝶阀"],matKw:"蝶阀",level:"A"},

    {id:"CHECK_VALVE",t:"止回阀",cat:"阀门与功能",en:"check valve / non-return valve",
     origin:"止回阀靠介质压力与重力自动启闭，只允许水单向流动，防止倒流保护水泵和水源。",
     def:"依靠流体自身压力自动开启、并在倒流时自动关闭的阀门，用于防止介质反向流动。",
     plain:"『单向阀』，水只能往一个方向走，倒流时自动关上，常装在水泵出水口。",
     std:"GB/T 12236-2025",aliases:["逆止阀","单向阀","止回"],mark:["止回阀"],matKw:"止回阀",level:"A"},

    {id:"BALANCE_VALVE",t:"缓闭 / 先导",cat:"阀门与功能",en:"slow-closing / pilot-operated",
     origin:"缓闭（慢关）用于削减关阀水锤；先导是由小导阀先动作再控制主阀的结构。",
     def:"缓闭指阀门关闭末段减速以削减水锤冲击；先导式指用小型导阀控制主阀启闭的结构。",
     plain:"『缓闭』是关到最后放慢速度防水锤；『先导』是用小阀控制大阀。",
     std:"",aliases:["缓闭止回阀","先导式","缓闭"],mark:["缓闭","先导"],matKw:"",level:"A"},

    {id:"SOFT_SEAL",t:"弹性座封",cat:"阀门与功能",en:"resilient seated",
     origin:"弹性座封指闸板整体包覆橡胶，与阀座弹性贴合形成软密封，密封性好、启闭轻。",
     def:"闸板外包橡胶、靠弹性变形与阀座贴合密封的软密封结构，零泄漏、耐磨。",
     plain:"闸板外面包一层橡胶，压上去密封特别严，不易漏水。",
     std:"",aliases:["软密封","弹性座封闸阀"],mark:["弹性座封"],matKw:"闸阀",level:"A"},

    {id:"ECOCENTRIC",t:"双偏心 / 三偏心",cat:"阀门与功能",en:"double / triple eccentric",
     origin:"蝶阀的偏心结构：阀杆偏离密封面中心一次为单偏心，再偏离阀体中心为双偏心，加密封面锥角为三偏心（金属硬密封）。",
     def:"蝶阀阀杆相对于蝶板、阀体、密封面的偏心设计，减少启闭摩擦；三偏心可实现金属密封耐高温高压。",
     plain:"蝶阀的阀杆『故意偏心』，开关时不磨密封圈，三偏心的更耐用、能耐高温。",
     std:"",aliases:["偏心蝶阀","三偏心蝶阀"],mark:["双偏心","三偏心"],matKw:"蝶阀",level:"A"},

    {id:"THROTTLE",t:"节流 / 全开全关",cat:"阀门与功能",en:"throttling / on-off",
     origin:"节流指用阀门开度调节流量；闸阀、截止阀中闸阀不宜节流，蝶阀、球阀部分适用。",
     def:"节流是通过改变阀门开度控制流量；全开全关指阀门仅作通断、不作调节的使用方式。",
     plain:"『节流』是拿阀门调水量；『全开全关』是只当开关用，别半开着磨。",
     std:"",aliases:["调节流量","全开全关"],mark:["节流","全开全关"],matKw:"",level:"A"},

    /* ==================== 计量与仪表 ==================== */
    {id:"MIN_FLOW",t:"始动流量",cat:"计量与仪表",en:"minimum flow rate / starting flow",
     origin:"始动流量是水表开始连续转动计量的最小流量，越小越灵敏，反映水表低流速性能。",
     def:"水表在规定条件下开始转动并能连续计量的最小流量值。",
     plain:"水流小到多少水表才开始转，这个值越小水表越灵敏。",
     std:"GB/T 778.1-2018",aliases:["始动流量","最小流量"],mark:["始动流量"],matKw:"水表",level:"A"},

    {id:"TURNDIVER",t:"量程比",cat:"计量与仪表",en:"flow range / turndown ratio",
     origin:"量程比＝最大计量流量/最小计量流量，反映水表计量的流量范围宽度。",
     def:"水表能准确计量的最大流量与最小流量之比，量程比越大，适应的流量范围越宽。",
     plain:"水表『能测的范围有多宽』，大流量小流量都测得准，说明量程比大。",
     std:"GB/T 778.1-2018",aliases:["量程比","流量范围"],mark:["量程比"],matKw:"水表",level:"A"},

    {id:"STRAIGHT_PIPE",t:"直管段",cat:"计量与仪表",en:"straight pipe section",
     origin:"水表、流量计前后需留一段等径直管，使水流平稳，保证计量准确。",
     def:"计量仪表前后为满足流态要求而设置的等径直管长度，通常前 10D 后 5D。",
     plain:"水表前后要留一段直直的管子让水平稳下来，不然读数不准。",
     std:"GB/T 778.2-2018",aliases:["直管段"],mark:["直管段"],matKw:"",level:"A"},

    {id:"REMOTE_METER",t:"远传 / 智能水表",cat:"计量与仪表",en:"remote reading meter",
     origin:"远传水表通过有线 M-Bus 或无线 NB-IoT/LoRa 把读数传到管理平台，实现自动抄表。",
     def:"带通信模块、可将用水量数据远程传输至管理系统的水表，支持自动抄表与在线监测。",
     plain:"不用人工抄表，水表自己把读数发到平台上的『智能表』。",
     std:"GB/T 778.1-2018",aliases:["远传水表","智能水表","远传"],mark:["远传"],matKw:"水表",level:"A"},

    {id:"ULTRASONIC",t:"超声波计量",cat:"计量与仪表",en:"ultrasonic metering",
     origin:"超声波水表用『时差法』测流速：顺流与逆流传播时间差反映流速，无活动部件、不易磨损。",
     def:"利用超声波在顺流、逆流中传播的时间差测量流量的计量方式，无机械转动部件，压损小、寿命长。",
     plain:"靠超声波『听』水流的速度算水量，里面没有会磨损的转子，耐用。",
     std:"",aliases:["超声波水表","时差法"],mark:["超声波"],matKw:"水表",level:"A"},

    {id:"ELECTROMAG",t:"电磁计量",cat:"计量与仪表",en:"electromagnetic metering",
     origin:"电磁流量计依据法拉第电磁感应定律：导电液体切割磁力线产生感应电动势，与流速成正比。",
     def:"利用导电流体在磁场中流动产生感应电动势的原理测量流量的方法，无阻流部件。",
     plain:"导电流体流过磁场会『发电』，电压大小反映水流快慢，用来测流量。",
     std:"",aliases:["电磁流量计","电磁水表"],mark:["电磁"],matKw:"水表",level:"A"},

    {id:"B_LEVEL",t:"B级表 · 精度等级",cat:"计量与仪表",en:"accuracy class B",
     origin:"水表按计量精度分级（A、B、C、D），B 级是中高精度等级，国家计量检定规程 JJG 162 规定。",
     def:"水表准确度等级标识，B 级比 A 级计量误差更小、始动流量更低，是民用给水常用等级。",
     plain:"水表的『精度等级』，B 级比 A 级更准，现在多用 B 级表。",
     std:"JJG 162",aliases:["B级","精度等级","准确度等级"],mark:[],matKw:"水表",level:"A"},

    /* ==================== 标准体系 ==================== */
    {id:"GB",t:"GB / GB/T · 国家标准",cat:"标准体系",en:"Guobiao (national standard)",
     origin:"GB 是『国标』拼音首字母，GB 为强制性国家标准，GB/T 为推荐性国家标准（T=推荐）。",
     def:"由国家标准化管理机构发布的国家标准。GB 为强制性必须执行；GB/T 为推荐性，鼓励采用。",
     plain:"『国标』，GB 是必须执行的强制性标准，GB/T 是推荐性标准。GB/T 9124.1 就是法兰的推荐性国标。",
     std:"",aliases:["国标","国家标准","GB/T","强制性标准","推荐性标准"],
     mark:[],matKw:"",level:"A"},

    {id:"CJ",t:"CJ/T · 城镇建设行业标准",cat:"标准体系",en:"urban construction industry standard",
     origin:"CJ/T 是『城建』拼音首字母，指城镇建设行业推荐性标准，供水行业大量产品标准属此类。",
     def:"住房和城乡建设领域发布的推荐性行业标准，如 CJ/T 136（衬塑钢管）、CJ/T 188（户外水表）。",
     plain:"城建行业的推荐性标准，很多供水产品（衬塑管、水表）都按 CJ/T 执行。",
     std:"",aliases:["城建标准","城镇建设标准"],mark:[],matKw:"",level:"A"},

    {id:"STD_ORG",t:"ISO / EN / AWWA",cat:"标准体系",en:"international standards bodies",
     origin:"ISO=国际标准化组织；EN=欧洲标准；AWWA=美国给水工程协会（American Water Works Association）。",
     def:"常见国外/国际标准化组织：ISO 为国际通用标准，EN 为欧洲标准，AWWA 为美国供水行业标准。",
     plain:"国外标准：ISO 是国际的，EN 是欧洲的，AWWA 是美国的供水标准。",
     std:"",aliases:["ISO","EN","AWWA","国际标准"],mark:[],matKw:"",level:"A"},

    {id:"STD_YEAR",t:"标准号中的年份",cat:"标准体系",en:"standard designation year",
     origin:"标准号末尾的『-2019』表示发布/修订年份，如 GB/T 9124.1-2019 即 2019 版。",
     def:"标准编号中横线后的四位数字为该标准的发布或修订年份，用于区分不同版本，旧版通常被新版替代。",
     plain:"标准号后面那个『-2019』是年份，表示这一版是 2019 年发布的，用标准要看现行版本。",
     std:"",aliases:["标准年份","现行标准"],mark:[],matKw:"",level:"A"},

    /* ==================== 平台功能 ==================== */
    {id:"F_CALC",t:"口径计算器",cat:"平台功能",en:"pipe diameter calculator",
     origin:"平台功能实验区第一个工具，用于管材口径、壁厚与流量的现场快速换算。",
     def:"输入公称直径、材质、压力等级等参数，自动计算对应外径、壁厚、流量的小工具，离线可用。",
     plain:"选好口径材质，自动算出外径壁厚流量，现场不用翻表。",
     std:"",aliases:["计算器","口径计算"],mark:[],matKw:"",level:"A"},

    {id:"F_SLANG",t:"行话对照",cat:"平台功能",en:"slang dictionary",
     origin:"平台功能实验区工具，收录一线口语俗称与规范叫名的双向对照。",
     def:"把『哈夫节』『大小头』等口语俗称与规范学名一一对应，支持双向搜索、易混提醒的工具。",
     plain:"工人嘴里的『行话』对应书上正规名字，输入任一个就能查到另一个。",
     std:"",aliases:["行话","行话词典","俗称对照"],mark:[],matKw:"",level:"A"},

    {id:"F_FLANGE",t:"法兰螺栓孔距速查",cat:"平台功能",en:"flange bolt pattern lookup",
     origin:"平台功能实验区工具，依据现行 GB/T 9124.1-2019 提供 PN10/PN16 法兰连接尺寸查询。",
     def:"按 DN、PN、钢管系列查询法兰外径、螺栓孔中心圆、孔径、孔数与螺栓规格，支持按孔距反查。",
     plain:"输入 DN、PN 就查出法兰孔距孔数，配法兰垫片时对得上。",
     std:"GB/T 9124.1-2019",aliases:["法兰速查","孔距速查"],mark:[],matKw:"",level:"A"},

    {id:"F_TERM",t:"术语解释",cat:"平台功能",en:"term dictionary",
     origin:"平台功能实验区工具，也是本词库的展示页；课程正文与材料卡说明中的可点术语均来自本词库。",
     def:"汇总平台内缩写字母、标准术语、功能解释的词典；一处维护，课程正文、材料卡、词典页三处生效。",
     plain:"全平台的『术语小字典』，缩写含义、标准名词、功能解释都能查，课程和材料卡里点虚线词也调它。",
     std:"",aliases:["术语词典","术语库","术语解释"],mark:[],matKw:"",level:"A"},

    {id:"F_PROGRESS",t:"离开即完成 · 学习进度",cat:"平台功能",en:"learning progress",
     origin:"平台学习进度规则：离开当前步骤即按该页进度计入，无需额外点击『完成』按钮。",
     def:"课程学习进度按实际浏览到的步骤页自动记录，离开页面即按当前页进度结算，简化操作。",
     plain:"看到哪算到哪，退出这一页就自动记进度，不用再点『我学会了』。",
     std:"",aliases:["学习进度","离开即完成","专注模式"],mark:[],matKw:"",level:"A"}
  ];

  /* ---------- 易混对照组 ---------- */
  var confuseGroups=[
    {title:"DN 与 de（公称直径 vs 外径）",ids:["DN","DE"],
     warning:"钢管 DN 近似内径；但 PE 管在 GB/T 13663 后 DN 与 de 都指外径。看到 DN200 的 PE 管，别再当内径 200 去选配件。"},
    {title:"PN 数字与 MPa（压力换算）",ids:["PN","MPa"],
     warning:"PN 数字约等于 MPa×10：PN10≈1.0MPa，PN16≈1.6MPa。别把 PN16 当成 16MPa。"},
    {title:"PE80 与 PE100（材料等级）",ids:["PE100","MRS"],
     warning:"PE100 的 MRS=10.0MPa，比 PE80（8.0MPa）强度高。同口径 PE100 可更薄或更耐压，不可仅凭外观混用。"},
    {title:"SDR11 与 SDR17（壁厚承压）",ids:["SDR","MOP"],
     warning:"SDR 越小壁越厚越耐压：SDR11≈PN16、SDR17≈PN10。选购 PE 管务必核对 SDR，别把低压管用在高压工况。"},
    {title:"法兰类型 PL / SO / WN / BL",ids:["PL","SO","WN","BL"],
     warning:"PL 板式平焊最便宜用于低压；SO 带颈平焊居中；WN 带颈对焊承压最高用于重要管线；BL 是封口的盲板。连接方式不同，不可混用。"},
    {title:"密封面 RF 与 FF",ids:["RF","GASKET"],
     warning:"RF 突面最常用，FF 平面多用于铸铁/非金属法兰；两片法兰密封面型式必须配对，垫片也要匹配。"}
  ];

  function norm(s){
    return String(s==null?"":s).toLowerCase().replace(/[\s\-—_·（）()]/g,"");
  }

  window.TERM_DICT={
    version:"1.0",
    status:"依据现行标准与行业资料复核整理（非培训中心正式签核）",
    entries:entries,
    cats:["缩写代号","尺寸与压力","管材与材料","连接与密封","阀门与功能","计量与仪表","标准体系","平台功能"],
    confuseGroups:confuseGroups,
    norm:norm
  };

  /* 自检断言：关键缩写与来源必须存在，便于发版前校验 */
  window.__TERM_ASSERT__=function(){
    var errs=[],ids={},byId={};
    entries.forEach(function(e){
      if(ids[e.id]) errs.push("重复 id: "+e.id);ids[e.id]=1;byId[e.id]=e;
      if(!e.t||!e.cat) errs.push("缺字段: "+e.id);
    });
    ["DN","PN","SDR","MRS","PE100","PL","WN","FLANGE_K","GB","F_TERM"].forEach(function(id){
      if(!byId[id]) errs.push("缺关键词条: "+id);
    });
    confuseGroups.forEach(function(g){g.ids.forEach(function(id){if(!byId[id])errs.push("易混组引用缺失: "+id);});});
    return {ok:errs.length===0,errors:errs,count:entries.length};
  };
})();

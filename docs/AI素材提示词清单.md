# 《别拦我退钱！》纯静态 AI 生图提示词手册（透明底 · 合图高效版）

> **超省力方案**：同一角色的多个表情放在**同一张透明底横图**里一次生成（角色间留足空白、互不重叠、无网格线无文字），5 件实物道具也可 1 张图一次出齐！**总共只需生成 8 张图**，你生成完丢给我或放进 `docs/raw_sheets/`，我跑脚本自动按透明度精准切图成独立 PNG 接进游戏！

---

## 一、三幻神角色表情差分合图（只需生成 3 张 · 16:9 横版 · 透明背景）

> **操作方式**：每张图都上传对应的原图（`docs/ref_images/`）作为角色一致性参考图；若你用的网页 AI 支持勾选「透明背景 / PNG」，记得一并打开。

### 1. 奶蛙 3 表情合图（保存为 `sheet_frog.png`，上传参考图：`ref_milkfrog.png`）
- **切图规划**：从左到右 3 个独立全身姿态（待机 → 张嘴炫饭 → 捂肚狂笑）
- **中文提示词**：
  > 角色三表情差分设定图（Sprite Sheet），16:9横版，透明背景（transparent background）。严格保持参考图中黄色软胶圆滚滚小生物的原始外貌、亮黄皮肤、大黑眼淡绿眼圈和短胖四肢完全一致。画面中水平并排等距排列3个完整全身姿态，彼此之间留出充足透明空白间距、严禁互相重叠或粘连，无分割线、无边框、无地面阴影、无任何文字：
  > 【左侧】待机原貌：开心举起短胖小手、抬起一只小短脚踏步，微笑张嘴；
  > 【中间】炫饭表情：超级兴奋地张大圆圆的嘴巴准备大口吃东西，两只小手举在嘴边，圆肚子微微鼓起，眼神直勾勾盯着前方；
  > 【右侧】狂笑表情：眼睛笑眯成弯弯的得意弧线（保留淡绿眼圈），张大嘴哈哈狂笑，双手捂着圆滚滚的肚子微微后仰。
  > 3D光滑软胶盲盒质感，统一棚拍柔光，边缘干净锐利方便后续切图。
- **英文提示词**：
  > Character expression sprite sheet, 16:9 horizontal layout on a fully transparent background (isolated PNG, alpha transparency). Strictly keep the exact yellow smooth soft-vinyl chubby mascot from the reference image consistent across all 3 poses (big round black eyes with pale greenish rims, stubby arms, short thick legs). Arrange 3 full-body poses horizontally in a single neat row with generous empty transparent space between each pose so they never overlap or touch, NO dividing grid lines, NO borders, NO floor shadows, NO text:
  > [Left] Idle pose: cheerfully raising stubby arms and lifting one short foot with a happy open-mouth smile;
  > [Center] Eating pose: excitedly opening its mouth wide ready to chomp food, stubby hands raised near cheeks, plump swollen belly;
  > [Right] Laughing pose: leaning back slightly laughing cheekily with smug curved squinting eyes (keeping pale greenish rims), wide open laughing mouth, hands clutching its round belly.
  > Consistent smooth 3D vinyl toy render, clean crisp silhouettes ready for easy cropping.

---

### 2. 肥嘟嘟黄袋鼠 3 表情合图（保存为 `sheet_roo.png`，裁剪上传参考图左侧：`ref_roo_and_cow.jpg` 左）
- **切图规划**：从左到右 3 个独立全身姿态（稳坐耍赖 → 开心拍手 → 穿帮惊慌）
- **中文提示词**：
  > 角色三表情差分设定图（Sprite Sheet），16:9横版，透明背景（transparent background）。严格保持参考图左侧胖乎乎亮黄色袋鼠的原貌（长圆大棕鼻头、浅黄大圆肚皮、纯黄大竖耳、短胖坐姿）在3个姿态中完全一致，并给它戴上一顶贴合脑袋的简洁亮黄色黑边外卖骑手小头盔（头盔顶部留孔露出两只纯黄大竖耳，不遮挡脸和眼睛，头盔上无任何品牌Logo和文字）。画面中水平并排等距排列3个完整全身姿态，彼此之间留出充足透明空白间距、严禁互相重叠或粘连，无分割线、无边框、无地面阴影、无任何文字：
  > 【左侧】稳坐耍赖：圆滚滚坐在原地，小圆眼淡定微斜视，神态嚣张又憨萌；
  > 【中间】开心拍手：超级高兴，小眼睛笑得亮晶晶弯起来，两只短胖前爪在圆肚皮前欢快地拍手搓手，大尾巴翘起；
  > 【右侧】穿帮惊慌：做贼心虚被当场抓包，两只小圆眼惊恐瞪大并慌张斜视一边，两只短手缩在胸前，嘴巴尴尬抿紧。
  > 3D软胶粘土质感，统一棚拍柔光，边缘干净锐利方便后续切图。
- **英文提示词**：
  > Character expression sprite sheet, 16:9 horizontal layout on a fully transparent background (isolated PNG, alpha transparency). Strictly keep the exact chubby bright-yellow sitting kangaroo mascot from the reference image consistent across all 3 poses (large brown oval nose, pale-yellow round belly, tall plain yellow ears, upturned tail), wearing a sleek simple bright-yellow delivery scooter helmet with a thin black rim (tall yellow ears poking cleanly out the top, face and eyes completely unobstructed, strictly NO brand logo and NO text on the helmet). Arrange 3 full-body poses horizontally in a single neat row with generous empty transparent space between each pose so they never overlap or touch, NO grid lines, NO borders, NO floor shadows, NO text:
  > [Left] Sitting smug pose: plump sitting posture with a deadpan goofy sideways glance;
  > [Center] Overjoyed pose: eyes smiling happily, stubby front paws clapping excitedly in front of its round belly, upturned wagging tail;
  > [Right] Panicked caught pose: eyes wide open glancing nervously sideways in guilty shock, stubby paws pulled defensively against its chest with an awkward stiff mouth.
  > Consistent smooth 3D matte-vinyl render, clean crisp silhouettes ready for easy cropping.

---

### 3. 牛来小黄牛 2 表情合图（保存为 `sheet_cow.png`，裁剪上传参考图右侧：`ref_roo_and_cow.jpg` 右）
- **切图规划**：左右 2 个独立全身姿态（麻木死鱼眼 → 罕见瞪眼震惊）
- **中文提示词**：
  > 角色双表情差分设定图（Sprite Sheet），16:9横版，透明背景（transparent background）。严格保持参考图右侧直立亮黄色小牛的原貌（棕色弯牛角、尖牛耳、直立圆胖黄色连体身子、淡粉肉色小手小脚、淡灰白色大宽厚牛嘴）在2个姿态中完全一致。画面中左右水平并排排列2个完整全身姿态，中间留出非常充足的透明空白间距、严禁互相重叠，无分割线、无边框、无地面阴影、无任何文字：
  > 【左侧】冷漠待机：僵硬直立站着，半睁扁平的麻木死鱼眼和平眉，闭着厚嘴唇面无表情，灵魂出窍的打工人神态；
  > 【右侧】呆滞震惊：原本半睁的麻木死鱼眼罕见地猛然瞪大圆了一圈，眉毛抬起，宽厚灰白牛嘴微微张开一条缝，两只淡粉小手略微向外张开僵在原地，极其荒诞搞笑。
  > 3D塑料粘土质感，统一棚拍柔光，边缘干净锐利方便后续切图。
- **英文提示词**：
  > Character expression sprite sheet, 16:9 horizontal layout on a fully transparent background (isolated PNG, alpha transparency). Strictly keep the exact standing bright-yellow humanoid calf mascot from the reference image consistent across both poses (brown curved horns, pointed ears, upright chubby yellow body, pale pink hands and feet, wide pale grayish-pink cow muzzle). Arrange 2 full-body poses side-by-side horizontally with wide empty transparent space between them, never touching or overlapping, NO grid lines, NO borders, NO floor shadows, NO text:
  > [Left] Deadpan idle pose: stiffly standing upright with half-lidded flat numb eyes, straight eyebrows, closed mouth, completely blank exhausted expression;
  > [Right] Deadpan shocked pose: normally half-lidded eyes suddenly widened open in stunned disbelief, eyebrows raised slightly, wide cow mouth slightly agape, pale pink hands frozen slightly outward.
  > Consistent 3D matte-vinyl render, clean crisp silhouettes ready for easy cropping.

---

## 二、5 件高清实物道具合图（1 张图出齐 · 16:9 横版 · 透明背景）

### `sheet_props.png`（5 件道具整齐分排、充足留白、一眼认出！）
- **切图规划**：上排 3 件（黄桃罐头、翻盖垃圾桶、五星好评奖章）+ 下排 2 件（准点下班打卡机、翘角假太阳贴纸）
- **中文提示词**：
  > 游戏3D写实可爱实物道具素材合集（Game Prop Icon Sheet），16:9横版，透明背景（transparent background）。画面中整齐摆放5个完全独立的3D精致实物道具（上排3个、下排2个居中对齐），每个道具之间留出非常充足的透明空白间隔、绝不重叠或粘连，无边框、无网格线、无地面阴影、无任何文字标签：
  > 1.【上排左】黄桃罐头：透明圆玻璃罐装着晶莹糖水和饱满亮黄半块黄桃果肉，银色金属盖微掀开一角，一眼认出；
  > 2.【上排中】翻盖垃圾桶：圆润厚实的浅银灰桶身配珊瑚红桶口，顶部翻盖大大掀开露出桶口，一眼认出；
  > 3.【上排右】五星好评奖章：闪闪发光的立体烫金大五角星奖章，底部垂着两条小巧暖红色绶带飘带；
  > 4.【下排左】准点下班打卡机：复古可爱奶油白配浅蓝办公室纸卡考勤机，有简约指针小表盘、发亮的翠绿色通行灯，顶部插槽露出一半浅黄纸质考勤卡；
  > 5.【下排右】翘角假太阳贴纸：亮黄色憨萌微笑卡通太阳不干胶贴纸，带白色模切轮廓边，右下角明显向上卷起翘起一角并露出白色背胶。
  > 精致3D光滑玩具渲染质感，柔和均匀棚拍光，边缘干净清晰方便切图。
- **英文提示词**：
  > 3D stylized realistic game prop icon sheet, 16:9 horizontal layout on a fully transparent background (isolated PNG, alpha transparency). Arrange 5 distinct, isolated 3D game items in a neat spacious layout (3 items on top row, 2 items centered on bottom row) with wide empty transparent margins between every item so nothing touches or overlaps, NO grid lines, NO borders, NO floor shadows, NO text or labels:
  > [Top-left] Clear round glass jar of golden canned yellow peaches with plump yellow peach halves in sparkling syrup and a slightly loosened silver metal lid;
  > [Top-center] Chunky round matte light-silver office trash bin with a coral-red rim and its hinged flip-top lid propped wide open;
  > [Top-right] Gleaming chunky 3D golden five-star rating medal badge with two small warm-red ribbon tails at the bottom;
  > [Bottom-left] Cute retro cream-and-pastel-blue office punch-card time clock machine with a small analog clock dial, glowing bright green light, and a yellow paper timecard sticking halfway out the top slot;
  > [Bottom-right] Bright yellow smiling cartoon sun die-cut vinyl sticker with a clean white border, its bottom-right corner dramatically peeled and curled up showing white sticker backing.
  > Cohesive high-craft 3D glossy toy render, crisp clean edges ready for easy cropping.

---

## 三、开场 4 格引入小漫画（4 张完整 16:9 场景静图，不需要透明背景）

> **风格**：温馨写实 3D 微电影喜剧风，严禁任何画面文字、对话气泡与品牌 Logo。

### 1. `comic1.jpg` — 23:55 饥肠辘辘点宵夜（无需参考图）
- **中文**：16:9横屏，温馨精致的3D写实动画风格。深夜23:55，暖黄台灯照亮舒适的租房书桌，窗外是深蓝城市夜景。一名穿睡衣的疲惫年轻打工人坐在桌边揉着肚子，满眼放光地举着手机点外卖，上方飘着一个半透明云朵幻想气泡，里面是热气腾腾的麻辣面、烤串和一罐金黄晶莹的玻璃瓶装黄桃罐头。光影精致温暖，无任何文字。
- **英文**：16:9 widescreen, cozy Pixar-like stylized 3D realistic night scene. Late night at a warm lamp-lit apartment desk by a dark blue starry city window. A tired young person in pajamas rubs their hungry tummy with sparkling eyes while ordering food on a smartphone, a dreamy translucent thought cloud above showing steaming spicy noodles, grilled skewers, and a sparkling glass jar of golden canned yellow peaches. Rich warm lighting, strictly no text, no watermark.

### 2. `comic2.jpg` — 23:59 门口外卖袋与开溜的肥嘟嘟（上传参考图：`ref_roo_and_cow.jpg` 左）
- **中文**：16:9横屏，精致3D写实喜剧动画风格。深夜居民楼推开的入户门第一视角，门口地垫上放着一个鼓囊囊的亮黄色纸质外卖袋。楼道柔和暖黄感应灯下，参考图里的那只圆滚滚亮黄色胖袋鼠（大棕鼻头、浅黄大肚皮、头戴一顶简洁亮黄黑边外卖小头盔且露出两只纯黄大竖耳、无Logo）正迈着短腿偷偷开溜，一边跑一边心虚回头斜眼瞄镜头，神态滑稽憨萌。无任何品牌Logo，无任何文字。
- **英文**：16:9 widescreen, cinematic stylized 3D comedy scene, POV looking out an open apartment front door into a dimly lit warm hallway at night. A bright yellow paper takeout bag sits on the doormat. Hurrying away down the corridor is the exact chubby bright-yellow kangaroo from the reference image (large brown oval nose, pale-yellow round belly, wearing a plain bright-yellow black-rimmed delivery scooter helmet with its tall yellow ears poking out the top, no logos), sneaking away while glancing back nervously with a hilarious guilty expression. Strictly no brand logos, no text.

### 3. `comic3.jpg` — 00:00 拆袋抓包吃光宵夜的奶蛙（上传参考图：`ref_milkfrog.png`）
- **中文**：16:9横屏，精致3D写实喜剧特写。暖黄台灯下的书桌上，亮黄色外卖纸袋被撕开，周围散落着舔得干干净净的黑色空外卖餐盒和筷子。纸袋正中央钻出参考图里的黄色软胶小生物奶蛙（圆润黄身子、大黑眼淡绿眼圈、短胖四肢），它一手举着空碗、一手拍着吃撑的圆肚皮，张大嘴得意地打出一团白色小饱嗝热气！画面精致搞笑，无任何文字。
- **英文**：16:9 widescreen, cinematic stylized 3D comedy close-up on a warm lamp-lit desk. A bright yellow paper takeout bag is torn open, surrounded by licked-clean empty takeout boxes and chopsticks. Popping out of the center of the torn bag is the exact yellow soft-vinyl chubby mascot from the reference image (big black eyes with pale greenish rims, stubby arms, happy open mouth), holding up an empty white bowl while patting its full belly and letting out a cute little puff of steam burp. Strictly no text, no speech bubbles.

### 4. `comic4.jpg` — 00:01 申请退款，三幻神金光破屏！（上传参考图：`ref_milkfrog.png` + `ref_roo_and_cow.jpg`）
- **中文**：16:9横屏，高燃喜剧3D动画风格。第一人称一只手举着发亮的智能手机（屏幕是抽象红绿按钮界面，无具体文字），手机屏幕迸发金黄色光芒特效，参考图里的三只黄色软胶神兽并排从手机屏幕里钻出来拦住画面：左边是开心大笑的黄色奶蛙，中间是圆滚滚坐着的大棕鼻头肥嘟嘟黄袋鼠（头戴简洁亮黄黑边外卖小头盔、露出两只大竖耳、无Logo），右边是直立站着半睁厌世死鱼眼的黄色小牛牛来！戏剧性暖金光效，画面超精致搞笑，无任何文字和Logo。
- **英文**：16:9 widescreen, dramatic comedic 3D animation climax. A first-person hand holds up a glowing smartphone showing an abstract green-and-red button UI (no readable text). Bursting out of the phone screen in a swirling golden flash are the exact three yellow 3D soft-vinyl creatures from the reference images side-by-side blocking the view: on the left the laughing yellow stubby-limbed milkfrog, in the center the rotund big-brown-nosed yellow kangaroo wearing a plain yellow black-rimmed delivery helmet with tall ears poking out (no logos), on the right the stiffly standing yellow calf with half-lidded numb deadpan eyes and pale pink hands. Warm golden volumetric lighting, crisp high-craft render, strictly no text, no logos.


---

## 四、v2.1 真实质感精修新增 3 张素材提示词（直接放进 `public/assets/` 刷新自动生效！）

> **说明**：代码已全部预埋自动检测加载逻辑，生成后直接保存到 `public/assets/` 对应文件名，刷新浏览器即可无缝替换生效，无需改代码。

### 1. `public/assets/prop_sun_day.png` — 第 5 关白天同款无翘角太阳（1:1 正方形 · 透明背景 · **上传参考图：`public/assets/prop_sun_sticker.png`**）
- **用途**：与 `prop_sun_sticker.png` 保持 100% 相同造型和表情，但**去掉白色模切贴纸边和右下角卷起翘角**，是一颗完整的发光太阳；切入深夜模式后无缝切换为 `prop_sun_sticker.png` 露出翘角贴纸！
- **中文提示词**：
  > 严格保持参考图中这颗亮黄色微笑卡通3D太阳的原始造型、12个圆润太阳光芒角、弯弯棕色笑眼、橙红小腮红和开心张嘴的舌头表情完全一致（1:1构图，透明背景 PNG）。**重要修改：完全移除参考图外围的白色不干胶贴纸描边，并将右下角卷起翘起的折角彻底展平复原为完整对称的太阳光芒角**，不要有任何卷边、折痕或背胶。整体呈现饱满温暖的3D光滑软胶质感，四周散发极轻微柔和的金黄色暖光光晕，干净居中，无任何文字。
- **英文提示词**：
  > Strictly keep the exact smiling 3D cartoon yellow sun from the reference image (same 12 rounded sun rays, curved happy brown eyes, warm orange cheeks, cheerful open mouth with tongue) in a 1:1 square layout on a fully transparent PNG background. **CRITICAL EDIT: completely remove the white die-cut sticker outline border and completely flatten/restore the curled-up bottom-right corner into normal symmetrical yellow sun rays**, with zero peeling, zero paper curl, zero white sticker backing. Smooth glossy 3D toy render emitting a subtle warm golden sunlight glow, centered cleanly, strictly no text, no watermark.

### 2. `public/assets/photo_bbq_real.jpg` — 第 4 关滑块拼图底图 + 第 6 关假烤串干扰图（16:9 横图 · 无需透明 · 无需参考图）
- **用途**：**一图两用**——同时用于第 4 关滑块验证的高清美食拼图底图，以及第 6 关盖在空餐盒上的“商家实拍烤串”被擦除层！
- **中文提示词**：
  > 16:9横屏，超写实美食微距商业摄影风格（外卖App爆款实拍图质感）。深色原木烧烤桌面上，一个金属锡纸托盘里整齐摆满6根油光发亮、滋滋冒热气的炭烤羊肉串，肉块肥瘦相间烤至焦香微脆，表面撒满金黄孜然粒、白芝麻和红色辣椒面，旁边配一碗油润诱人的葱油辣拌面和几瓣青柠，暖黄色深夜烧烤店氛围光，浅景深清晰对焦烤串主体，色彩浓郁极具食欲，手机外卖实拍自然质感，严禁任何文字、Logo或水印。
- **英文提示词**：
  > 16:9 widescreen, ultra-realistic food photography (authentic high-end delivery app dish photo). On a dark wooden late-night BBQ table, a foil-lined metal tray holds 6 glistening, steaming charcoal-grilled lamb skewers with crispy caramelized edges generously dusted with golden cumin seeds, white sesame, and red chili flakes, alongside a glossy bowl of spicy scallion oil noodles. Warm inviting midnight barbecue stall lighting, crisp focus on the juicy skewers, rich appetizing colors, authentic smartphone food photo look, strictly no text, no logos, no watermarks.

### 3. `public/assets/photo_empty_box.jpg` — 第 6 关买家举证纯空餐盒实拍图（16:9 横图 · 无需透明 · **上传参考图：`public/assets/comic3.jpg`**）
- **用途**：第 6 关擦掉烤串干扰图后露出的“纯空外卖盒”实拍底图（去掉 `comic3.jpg` 中间的奶蛙，保留干净空盒和撕开的黄纸袋，与牛来冲进来挡镜头的画面绝配！）。
- **中文提示词**：
  > 16:9横屏，写实3D微电影室内实拍质感，参考 `comic3.jpg` 的暖黄台灯书桌环境与视角，但**画面中完全不要出现任何卡通角色或黄色小生物（彻底移除奶蛙）**！暖黄台灯照亮的木质书桌上，一个被撕开的亮黄色外卖纸袋空空地倒在中间，周围散落着3个已经打开、吃得干干净净的黑色透明盖塑料空外卖餐盒、一个空小白碗、6根舔干净的光秃秃烤串竹签和一双一次性木筷子，还有一团揉皱的纸巾。真实手机俯拍买家举证照片质感，构图留出中央视觉焦点，严禁任何文字和Logo。
- **英文提示词**：
  > 16:9 widescreen, realistic cozy 3D-style indoor smartphone photo matching the warm lamp-lit wooden desk and lighting of the reference image, but **STRICTLY NO cartoon characters, NO mascots, NO creatures anywhere in the scene**. On the wooden desk sits a torn-open completely empty bright yellow paper takeout bag in the center, surrounded by 3 opened licked-clean black plastic takeout containers with clear lids, one empty white bowl, 6 bare clean wooden skewer sticks, a pair of disposable chopsticks, and a crumpled napkin. Authentic buyer proof-of-empty-delivery photo look, strictly no text, no logos, no watermarks.

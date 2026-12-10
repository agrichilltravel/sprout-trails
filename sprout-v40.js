/* Sprout Trails 4.0: compact navigation, mission integration, local-first cloud sync. */
(function () {
  'use strict';

  var v40 = {
    client: null,
    user: null,
    busy: false,
    applying: false,
    queued: false,
    localDirtyAt: 0,
    uploadedPhotoIds: new Set(),
    loadedClient: null
  };
  var v40PrefixKey = 'sprout_v40_local_prefix';
  var v40DirtyKey = 'sprout_v40_local_edit_at';
  var v40Bucket = 'sprout-journal';
  var v40Table = 'sprout_user_sync';
  var v40LanguageKey = 'sprout_language';
  var v40Language = 'th';
  var v40TextOriginal = new WeakMap();
  var v40TextRendered = new WeakMap();
  var v40AttributeOriginal = new WeakMap();
  var v40AttributeRendered = new WeakMap();
  var v40OriginalDateString = Date.prototype.toLocaleDateString;
  Date.prototype.toLocaleDateString = function (locales, options) {
    var requested = v40Language === 'en' && (locales === 'th-TH' || !locales) ? 'en-US' : locales;
    return v40OriginalDateString.call(this, requested, options);
  };
  var v40ThaiEnglish = {
    'หน้าแรก':'Home','สำรวจ':'Explore','การเดินทางของฉัน':'My Journey','ฟาร์ม':'Farm','ส่วนตัว':'Profile',
    'ยินดีด้วย!':'Congratulations!','เย้! เก็บเข้าคอลเลกชัน':'Yay! Add to collection','ดวง':'stars',
    'ออกไปเที่ยว':'Go explore','ให้สวนของเราเติบโต':'Help our garden grow','สำรวจหัวหิน 14 แห่ง ปลดล็อกเมล็ดพันธุ์ เก็บเกี่ยว และสร้างฟาร์มในฝันของคุณ':'Explore 14 Hua Hin destinations, unlock seeds, harvest crops, and build your dream farm.',
    'เริ่มผจญภัย →':'Start exploring →','เข้าสวนของฉัน':'Visit my farm','วันนี้ไปทำอะไรดี?':'What would you like to do today?','โลกเล็ก ๆ ของนักสำรวจสีเขียว':'A little world for green explorers',
    'ฟาร์มของฉัน':'My Farm','ปลูก • เก็บเกี่ยว':'Grow • Harvest','ผจญภัย':'Adventure','14 จุดสำรวจ':'14 places to discover','ภารกิจ & กล่อง':'Missions & Rewards','รับรางวัลใหม่':'Claim new rewards',
    'มินิเกม':'Mini Games','จับคู่ • Quiz':'Memory • Quiz','พาสปอร์ต':'Passport','ตราประทับ':'Stamps','จัดทริป':'Plan a Trip','ออกแบบการเดินทาง':'Plan your journey',
    'บันทึกเรื่องราวระหว่างทาง':'Keep a travel journal','เก็บความทรงจำจากสวนและฟาร์มที่คุณชอบ':'Save memories from your favorite gardens and farms','เปิดสมุดบันทึก':'Open My Journal',
    'น้องต้นกล้า 🌱':'Sprout 🌱','ออกไปค้นพบฟาร์มใหม่กันเถอะ!':'Let’s discover a new farm!','พาฉันออกเที่ยว':'Take me exploring','สมุดการสำรวจของฉัน':'My exploration journal','0/14 แห่ง':'0/14 places','ทุกการเดินทางคือการเติบโต':'Every journey helps us grow','ดูสถานที่ทั้งหมด':'View all destinations',
    'เริ่มต้นผจญภัยใน 3 ขั้นตอน':'Start your adventure in 3 steps','ซ่อน ✕':'Hide ✕','01 · เลือกจุดหมาย':'01 · Choose a destination','เปิดแผนที่หรือให้ไกด์วางแผนเที่ยว':'Open the map or ask the guide to plan a trip',
    '02 · ทำภารกิจจริง':'02 · Complete real-world missions','เช็กอิน เก็บภาพ ตอบคำถามเกษตร':'Check in, take photos, and answer farm questions','03 · ปลดล็อกของพิเศษ':'03 · Unlock special items','สะสมตราทอง ของแต่งสวน และชุดเพื่อนเดินทาง':'Collect gold stamps, garden decor, and travel buddy outfits',
    'วันนี้คุณรู้สึกอย่างไร?':'How are you feeling today?','🎲 สุ่มตามอารมณ์นี้':'🎲 Find a place for this mood','ล้าง':'Clear','สำรวจสถานที่ท่องเที่ยวเชิงเกษตร':'Explore agri-tourism destinations','🎛️ ตัวกรอง':'🎛️ Filters','💰 เลือกระดับงบประมาณ':'💰 Choose a budget','ล้างตัวกรองทั้งหมด':'Clear all filters',
    'กำลังกรองตามอารมณ์:':'Showing places for:',
    'ไพ่แห่งการเดินทาง':'Travel Dice','แตะที่ลูกเต๋า 3 มิติหรือกดปุ่มด้านล่างเพื่อสุ่มสถานที่ทันที':'Tap the 3D dice or the button below to pick a destination','🎲 เลือกไพ่สุ่มสถานที่':'🎲 Pick a random destination','⚙️ ปรับแต่งความชอบเพิ่มเติม (กดเพื่อเปิด) ▼':'⚙️ More preferences (tap to expand) ▼','สไตล์การท่องเที่ยว (บุคลิก)':'Travel style','งบประมาณที่ต้องการ':'Preferred budget','ทุกงบประมาณ':'Any budget','เข้าชมฟรี':'Free entry','งบประหยัด':'Budget-friendly','ปานกลาง':'Moderate','อารมณ์ตอนนี้':'Current mood','ทุกอารมณ์':'Any mood',
    '← กลับแผนที่ผจญภัย':'← Back to Explore','📡 ตำแหน่งฉัน':'📡 My location','🗺️ แผนที่ออนไลน์ / ลองใหม่':'🗺️ Online map / Retry','📋 รายชื่อ & นำทาง':'📋 Places & Directions','🧭 ชั้นแผนที่:':'🧭 Map layer:','(พร้อมรองรับ NOSTRA Map)':'(NOSTRA Map supported)','📡 กดเช็กอินจุดใกล้ฉันเมื่อถึงสถานที่จริง (ระยะ ≤ 500 ม.)':'📡 Check in when you are within 500 m of a destination','📍 เช็กอินจุดใกล้ฉัน':'📍 Check in nearby','สำรวจสถานที่ & เปิดแผนที่จริง':'Explore places & open the live map','เลือกสถานที่ด้านล่างเพื่อเปิดแผนที่ Google Maps หรือดูรายละเอียดและเช็กอิน':'Choose a place below to open Google Maps, view details, or check in',
    '🪪 บัตร & สติกเกอร์':'🪪 Explorer Card & Stickers','⭐ ภารกิจรับดาว':'⭐ Star Missions','🌱 ปลูกต้นไม้':'🌱 Grow Trees','เช็กอินสถานที่':'Place check-ins','สติกเกอร์ปลดล็อค':'Stickers unlocked','ต้นไม้โตเต็มวัย':'Mature trees','✨ แตะสติกเกอร์ด้านล่างเพื่อติดบนบัตร • ลากย้ายตำแหน่งได้':'✨ Tap a sticker to add it to your card, then drag to move it','🎨 เปลี่ยนสีพื้นหลังบัตร':'🎨 Change card background','➕ ขยาย':'➕ Zoom in','➖ ย่อ':'➖ Zoom out','🗑️ ลบ':'🗑️ Remove','🏷️ คลังสติกเกอร์ประจำสถานที่ & ต้นไม้':'🏷️ Place & Tree Sticker Collection','เดินทางไปสถานที่จริงและเปิด GPS เช็กอินในระยะ 500 ม. เพื่อปลดล็อคสติกเกอร์มาแต่งบัตร':'Visit a destination and check in within 500 m to unlock a sticker for your card','ดาวสะสมทั้งหมดของคุณ':'Your total stars','🌱 ใช้ดาวปลดล็อคต้นไม้':'🌱 Spend stars to unlock trees','🌱 แปลงปลูกต้นไม้หัวหิน':'🌱 Hua Hin Tree Garden','แตะแปลงว่างเพื่อปลูก • แตะต้นไม้เพื่อรดน้ำ (โตเต็มวัยรับสติกเกอร์พิเศษ!)':'Tap an empty plot to plant, or a tree to water it. Mature trees earn a special sticker!','⭐ ดาวของคุณ:':'⭐ Your stars:','🛒 ใช้ดาวปลดล็อคพันธุ์ไม้ประจำถิ่น':'🛒 Spend stars to unlock local plants',
    'นักสำรวจของฉัน':'My Explorer Profile','บัตรเดิม พาสปอร์ต และเรื่องราวจากการเดินทาง':'Your explorer card, passport, and travel stories','📕 พาสปอร์ต':'📕 Passport','สมุดบันทึก':'My Journal','บัตร & สติกเกอร์เดิม':'Classic card & stickers','ข้อมูลส่วนตัวผู้ใช้งาน':'Player information','แก้ไข / สลับบัญชี':'Edit / Switch account','ดาวสะสม':'Stars collected','เช็กอินจริง (GPS)':'GPS check-ins','สถานที่ถูกใจ':'Saved places','🪪 บัตรนักสำรวจ & คลังสติกเกอร์':'🪪 Explorer Card & Sticker Collection','ดูบัตร & Achievement':'View card & achievements','❤️ สถานที่ที่บันทึกไว้':'❤️ Saved places','➕ เพิ่มสถานที่ท่องเที่ยว':'➕ Add a destination',
    'สวนในฝันของฉัน':'My Dream Farm','ปลูก เก็บเกี่ยว และจัดสวนของคุณเอง':'Plant, harvest, and design your garden','ดูสวนและต้นไม้เดิม':'View garden and trees','ออกสำรวจหัวหิน':'Explore Hua Hin','เดินทางจริงเพื่อปลดล็อกตราประทับ เมล็ดพันธุ์ และรางวัล':'Visit destinations to unlock stamps, seeds, and rewards','แผนที่ GPS จริง':'Live GPS map','ทอยลูกเต๋า':'Roll the dice','ภารกิจและสมบัติ':'Missions & Treasures','รางวัลจากการลงมือทำและการเดินทาง':'Rewards for playing and exploring','ภารกิจดาวเดิม 7 รายการ':'7 classic star missions','← ภารกิจ':'← Missions','มินิเกมเกษตร':'Farm Mini Games','พักผ่อนกับเกม และเรียนรู้ผลผลิตท้องถิ่น':'Play games and learn about local produce','จับคู่ผลไม้ทั้ง 6 คู่ รับเหรียญเมื่อเล่นจบครั้งแรกของวัน':'Match all 6 fruit pairs to earn coins on your first game of the day','เริ่ม / เล่นใหม่':'Start / Restart','กดเริ่มเพื่อเล่น':'Press Start to play','← โปรไฟล์':'← Profile','← สำรวจ':'← Explore','จัดทริปในแบบของคุณ':'Plan your own trip','แนะนำจากข้อมูลสถานที่เดิม ไม่ใช่เวลาการเดินทางจริง':'Suggestions use destination information, not real travel times','ระยะเวลาเที่ยว':'Trip length','ครึ่งวัน · 2 จุด':'Half day · 2 places','หนึ่งวัน · 3 จุด':'One day · 3 places','สองวัน · 5 จุด':'Two days · 5 places','ความสนใจ':'Interests','งบประมาณ (ระดับค่าใช้จ่าย)':'Budget','ทุกระดับ':'Any level','ฟรี':'Free','ประหยัด':'Low-cost','โซน':'Area','ทุกโซน':'All areas','ป่าละอู':'Pa La-u','ทับใต้':'Thap Tai','หินเหล็กไฟ':'Hin Lek Fai','สร้างแผนเที่ยว':'Create itinerary','สมุดบันทึกการเดินทาง':'Travel Journal','บันทึกเรื่องราวส่วนตัวในอุปกรณ์ของคุณ':'Save personal travel stories on this device','สถานที่':'Destination','ความทรงจำ':'Memory','บันทึกความทรงจำ':'Save memory','เลือกเมล็ดพันธุ์':'Choose a seed',
    '🌾 คู่มือใช้งาน HUA HIN AGRO ESCAPE':'🌾 HUA HIN AGRO ESCAPE Guide','สรุปการใช้งานแต่ละหน้าแบบเข้าใจง่าย':'A simple guide to each page','🏡 1. หน้าแรก & 🎲 สุ่มเที่ยว':'🏡 1. Home & 🎲 Random trips','เลือกอารมณ์ที่ต้องการหรือกดทอยลูกเต๋า 3 มิติเพื่อค้นหาฟาร์ม คาเฟ่ และสวนผลไม้ในโซนหัวหิน–ป่าละอู':'Choose a mood or roll the 3D dice to find farms, cafes, and orchards around Hua Hin and Pa La-u','🗺️ 2. แผนที่ & 📍 เช็กอินด้วย GPS':'🗺️ 2. Map & 📍 GPS check-in','🏆 3. ภารกิจรับดาว & 🌱 ปลูกต้นไม้':'🏆 3. Star Missions & 🌱 Grow Trees','เริ่มใช้งานเลย':'Get started','เลือกโหมดการใช้งาน':'Choose how to play','ใช้งานแบบ Guest ได้ทันที หรือสร้างโปรไฟล์ในเครื่องเพื่อแยกเก็บข้อมูลส่วนตัว ดาว สติกเกอร์ และต้นไม้':'Play as a guest or create a local profile to keep personal data, stars, stickers, and trees separate','ชื่อโปรไฟล์ (บันทึกในเครื่อง)':'Profile name (saved on this device)','อีเมล (ไม่บังคับ)':'Email (optional)','บันทึกโปรไฟล์ในเครื่อง':'Save local profile','🌿 ใช้งานแบบ Guest':'🌿 Continue as Guest','สถานะการซิงก์ข้อมูล':'Sync status','ตั้งค่าบัญชี / ซิงก์':'Account / Sync','เชื่อมบัญชีและบันทึก':'Connect account and save','บันทึกโปรไฟล์ในเครื่อง':'Save profile on this device','ข้อมูลยังบันทึกอยู่ในอุปกรณ์นี้':'Data is saved on this device','ยังไม่ได้เชื่อมบัญชีออนไลน์':'Cloud account not connected','อีเมลอย่างเดียวไม่ทำให้ข้อมูลซิงก์ไปเครื่องอื่น':'An email address alone does not sync data to other devices','บัญชีออนไลน์เชื่อมต่อแล้ว':'Cloud account connected','ระบบพร้อมเชื่อมบัญชีออนไลน์':'Ready to connect a cloud account','กำลังซิงก์ข้อมูลและรูป My Journal':'Syncing data and My Journal photos','ข้อมูลซิงก์ล่าสุดแล้ว · จะซิงก์ซ้ำเมื่อมีการเปลี่ยนแปลง':'Data is up to date · Changes will sync automatically','ซิงก์ไม่สำเร็จ · ตรวจการตั้งค่าระบบออนไลน์และลองใหม่':'Sync failed · Check the cloud settings and try again',
    'ชื่อสถานที่ (ภาษาไทย) *':'Destination name (Thai) *','ชื่อสถานที่ (ภาษาอังกฤษ)':'Destination name (English)','โซน / ตำบลที่ตั้ง *':'Area / Subdistrict *','หมวดหมู่':'Category','คาเฟ่ & อาหาร':'Cafe & Food','สวนผลไม้':'Orchard','ฟาร์มสเตย์':'Farm Stay','ไร่องุ่น':'Vineyard','ศูนย์เรียนรู้':'Learning Center','ระดับงบประมาณ':'Budget level','กิจกรรมไฮไลต์ (คั่นด้วย ,)':'Highlights (separate with commas)','สิ่งอำนวยความสะดวก (คั่นด้วย ,)':'Facilities (separate with commas)','ช่องทางติดต่อ / ลิงก์แผนที่':'Contact / Map link','ละติจูด (ถ้ามี)':'Latitude (optional)','ลองจิจูด (ถ้ามี)':'Longitude (optional)','บันทึกสถานที่':'Save destination',
    'ฟาร์มสเตย์ท่ามกลางขุนเขาและธรรมชาติป่าละอู เหมาะกับการพักผ่อนแบบสโลว์ไลฟ์ สูดอากาศบริสุทธิ์':'A farm stay among the mountains and nature of Pa La-u, perfect for slow-living and fresh air.','ที่พักเชิงเกษตรโอบล้อมด้วยทิวเขาป่าละอู สัมผัสวิถีชาวสวนและผลไม้ตามฤดูกาล':'An agri-tourism stay surrounded by Pa La-u mountains, local farming, and seasonal fruit.','ไร่องุ่นชื่อดังในหุบเขาหัวหิน โดดเด่นด้วยวิวทิวทัศน์ไร่องุ่นสุดลูกหูลูกตา ร้านอาหาร และกิจกรรมชิมไวน์':'A well-known vineyard in Hua Hin valley, with sweeping views, a restaurant, and wine tasting.','พื้นที่สีเขียวบรรยากาศอบอุ่นในโซนทับใต้ เหมาะกับการแวะพักผ่อน จิบเครื่องดื่ม และถ่ายภาพธรรมชาติ':'A warm, green retreat in Thap Tai, ideal for relaxing, enjoying drinks, and taking nature photos.','คาเฟ่ในสวนป่าเชิงเกษตร บรรยากาศร่มรื่นใต้ร่มไม้ใหญ่ มีมุมถ่ายรูปสวยและเมนูเครื่องดื่มสดชื่น':'A peaceful cafe in an agricultural forest garden, shaded by large trees, with photo spots and refreshing drinks.','แหล่งเรียนรู้เกษตรทฤษฎีใหม่และเศรษฐกิจพอเพียงที่ประยุกต์เข้ากับวิถีชีวิตคนเมืองอย่างลงตัว':'A learning center for New Theory Agriculture and sufficiency economy, adapted to city life.','สวนทุเรียนป่าละอูแท้ขึ้นชื่อของหัวหิน เนื้อเนียนละเอียด กลิ่นหอมละมุน พร้อมเรียนรู้การดูแลสวนทุเรียน':'A famous Pa La-u durian orchard, known for smooth, fragrant fruit, where visitors can learn orchard care.','สวนผลไม้ผสมผสานในเขตป่าละอู บรรยากาศร่มรื่น เหมาะแก่การแวะเลือกซื้อผลไม้สดและสัมผัสธรรมชาติ':'A shady mixed-fruit orchard in Pa La-u, perfect for buying fresh fruit and enjoying nature.','สวนองุ่นบรรยากาศเป็นกันเอง เดินทางสะดวกใกล้ตัวเมืองหัวหิน เหมาะสำหรับแวะถ่ายรูปและเลือกซื้อผลิตภัณฑ์จากองุ่น':'A friendly vineyard near Hua Hin town, great for photos and browsing grape products.','ฟาร์มเกษตรเชิงท่องเที่ยวและพื้นที่กิจกรรมสำหรับครอบครัว ใกล้ชิดธรรมชาติและสัตว์เลี้ยงในฟาร์ม':'A family-friendly agri-tourism farm with outdoor activities, nature, and farm animals.','คาเฟ่และร้านอาหารท่ามกลางสวนดอกไม้และธรรมชาติอันร่มรื่น บริการอาหารไทย เครื่องดื่ม และขนมโฮมเมด':'A cafe and restaurant among flower gardens, serving Thai food, drinks, and homemade desserts.','ฟาร์มออร์แกนิกและคาเฟ่บรรยากาศอบอุ่นในบ้านทุ่งยาว ต.ทับใต้ เหมาะสำหรับครอบครัวและคนรักธรรมชาติ':'A welcoming organic farm and cafe in Ban Thung Yao, ideal for families and nature lovers.','วิสาหกิจชุมชนเกษตรอินทรีย์ ปลูกกาแฟโรบัสต้า สับปะรดและผักอินทรีย์ มีการแปรรูปกาแฟในไร่':'An organic community farm growing Robusta coffee, pineapple, and vegetables, with on-site coffee processing.','ฟาร์มที่เชื่อมโยงเกษตรอินทรีย์ ชุมชนและการใช้ทรัพยากรอย่างคุ้มค่า มีน้ำผึ้งชันโรง ข้าวอินทรีย์ และไข่ไก่':'A farm connecting organic agriculture, community, and resource care, with stingless-bee honey, organic rice, and eggs.',
    'กิจกรรมเด่น:':'Highlights:','ที่จอดรถ':'Parking','ห้องน้ำ':'Restroom','ห้องน้ำส่วนตัว':'Private restroom','พื้นที่กางเต็นท์/ลานกิจกรรม':'Camping / Activity area','จุดชมวิวภูเขา':'Mountain viewpoint','เดินชมสวนเกษตร':'Walk through the farm garden','ดูดาวและสัมผัสอากาศเย็นยามเช้า':'Stargazing and cool morning air','พักแรมโฮมสเตย์กลางไร่':'Stay at the farm homestay','ชมสวนผลไม้ป่าละอู':'Explore the Pa La-u orchard','ถ่ายภาพวิวทิวเขาและหมอกเช้า':'Photograph mountain and morning mist views','ที่จอดรถกว้างขวาง':'Ample parking','ร้านอาหารและคาเฟ่':'Restaurant and cafe','ห้องน้ำสะอาด':'Clean restrooms','จุดชมวิวและร้านของฝาก':'Viewpoint and gift shop','จิบกาแฟและเบเกอรีในสวนป่า':'Coffee and pastries in the forest garden','เดินเล่นชมพรรณไม้':'Walk among the plants','ถ่ายรูปเช็กอินมุมธรรมชาติ':'Take photos in nature spots','จุดนั่งพักในสวน':'Garden seating area','แปลงสาธิตการเกษตร':'Demonstration garden','ศาลาอบรม':'Workshop pavilion','เลือกซื้อและชิมทุเรียนป่าละอูสดจากสวน':'Buy and taste fresh Pa La-u durian','เดินชมสวนทุเรียนและผลไม้ตามฤดูกาล':'Explore the durian orchard and seasonal fruit','พูดคุยเรียนรู้เทคนิคการทำสวน':'Talk with growers and learn orchard techniques','จุดจอดรถหน้าสวน':'Parking by the orchard','จุดนั่งชิมผลไม้':'Fruit-tasting area','เดินชมซุ้มองุ่นและถ่ายภาพ':'Walk through grape arbors and take photos','เลือกซื้อองุ่นสดและผลิตภัณฑ์แปรรูป':'Buy fresh grapes and grape products','กิจกรรมฟาร์มสำหรับเด็กและครอบครัว':'Farm activities for children and families','เรียนรู้เกษตรอินทรีย์':'Learn about organic farming','ถ่ายภาพบรรยากาศฟาร์ม':'Take photos around the farm','เดินเล่นชมสวนดอกไม้':'Walk through the flower garden','รับประทานอาหารและเครื่องดื่มในสวน':'Enjoy food and drinks in the garden','จิบเครื่องดื่มและอาหารออร์แกนิก':'Enjoy organic drinks and food','ชมสวนเกษตรอินทรีย์':'Explore the organic garden','ชมแปลงเกษตรอินทรีย์':'Explore the organic plots','เรียนรู้การปลูกและคั่วกาแฟโรบัสต้า':'Learn to grow and roast Robusta coffee','เรียนรู้การใช้ชีวภัณฑ์ในสวน':'Learn about biological pest control','ทุเรียน':'Durian','กาแฟ':'Coffee',
    '📍 โซนที่ตั้ง & แผนที่นำทาง':'📍 Location & Directions','🌿 รายละเอียดสถานที่':'🌿 Destination details','🎯 กิจกรรมแนะนำ':'🎯 Suggested activities','🏡 สิ่งอำนวยความสะดวก':'🏡 Facilities','📞 ช่องทางติดต่อ & เช็กอิน GPS':'📞 Contact & GPS check-in','🎁 สติกเกอร์ประจำสถานที่:':'🎁 Destination sticker:','📍 เช็กอินด้วย GPS':'📍 Check in with GPS','✓ เช็กอินรับสติกเกอร์แล้ว':'✓ Checked in and sticker collected','นำทาง':'Directions','ไม่พบสถานที่ที่ตรงกับเงื่อนไข 🌿':'No matching destinations 🌿','สร้างหน้าความทรงจำใหม่':'Create a new memory','เลือกภาพจากเครื่อง':'Choose photos from device','ถ่ายรูปใหม่':'Take a new photo','บันทึกลง My Journal':'Save to My Journal','บันทึกหน้าลงสมุดของฉัน':'Save page to My Journal','ชั้นเก็บความทรงจำ':'Memory shelf','ภาพถ่ายจากตู้':'Photo Booth photos','เก็บแสงแดด รอยยิ้ม และเรื่องราวจากทุกที่ที่ไป':'Save the sunshine, smiles, and stories from every place you visit','แต่งภาพก่อนเก็บความทรงจำ':'Decorate photos before saving memories','เพิ่มรูปจากกล้องหรือคลัง แล้วเลือก “แต่งรูป” ใส่กรอบ ฟิลเตอร์ และสติกเกอร์':'Add a photo from your camera or library, then decorate it with frames, filters, and stickers','เพิ่มหน้าความทรงจำใหม่':'Add a new memory page','ลบความทรงจำ':'Delete memory','ลบหน้านี้และภาพถ่ายทั้งหมดในหน้านี้?':'Delete this page and all its photos?','ดูภาพ / บันทึก':'View / Save photo','ดาวน์โหลดโปสการ์ด':'Download postcard','ยังไม่มีหน้าความทรงจำสำหรับสถานที่นี้ ลองเพิ่มภาพแรกของคุณ':'No memories for this place yet. Add your first photo.','เลือกภาพจากเครื่อง: ไม่ได้เลือกไฟล์ใด':'Choose photos: no files selected','เพิ่มรูป':'Add photos',
    'ภารกิจประจำวัน':'Daily Missions','รับรางวัล':'Claim reward','รับแล้ว':'Claimed','ไปสวน':'Go to Farm','เล่นมินิเกม & Quiz':'Play Mini Games & Quiz','กล่องสมบัติแห่งหัวหิน':'Hua Hin Treasure Chest','ได้รับจากภารกิจและเช็กอิน · ไม่ใช้เงินจริง':'Earned from missions and check-ins · No real money used','✨ เปิดกล่องสมบัติ':'✨ Open Treasure Chest','ตราประทับการเดินทาง':'Travel stamps','สมุดนักสำรวจวิถีเกษตร':'Agri-tourism Explorer Passport','ยังไม่ได้เช็กอิน':'Not checked in yet','ข้อมูลสถานที่ยังเปิดได้':'Destination details remain available','เลือกสิ่งที่อยากทำ':'Choose an activity','ทุกฟังก์ชัน':'All Features','ฟาร์มและความสนุก':'Farm & Fun','เที่ยวและสำรวจ':'Travel & Explore','ความทรงจำและโปรไฟล์':'Memories & Profile',
    'โซนป่าละอู ต.ห้วยสัตว์ใหญ่ อ.หัวหิน':'Pa La-u area, Huai Sat Yai Subdistrict, Hua Hin','โซนบ้านคอกช้าง ต.หนองพลับ อ.หัวหิน':'Ban Khok Chang area, Nong Phlap Subdistrict, Hua Hin','โซนต.หินเหล็กไฟ อ.หัวหิน':'Hin Lek Fai Subdistrict, Hua Hin','โซนต.ทับใต้ อ.หัวหิน':'Thap Tai Subdistrict, Hua Hin','โซนบ้านหนองหญ้าปล้อง ต.ทับใต้ อ.หัวหิน':'Ban Nong Ya Plong, Thap Tai Subdistrict, Hua Hin','บ้านหนองไผ่ ต.ทับใต้ อ.หัวหิน':'Ban Nong Phai, Thap Tai Subdistrict, Hua Hin',
  };
  Object.assign(v40ThaiEnglish, {
    'ใช้ลูกศรซ้ายขวาหรือลากตะกร้า':'Use the left and right arrow keys, or drag the basket.',
    '⚙️ ปรับแต่งความชอบเพิ่มเติม (กดเพื่อเปิด)':'⚙️ Adjust preferences (tap to expand)','⭐ 0 ดวง':'⭐ 0 stars','ภารกิจ':'Missions','500 เมตร':'500 meters','เช็กอิน GPS':'GPS check-in','➕ เพิ่มสถานที่ท่องเที่ยวใหม่':'➕ Add a new destination','เพิ่มสถานที่เกษตร คาเฟ่ หรือฟาร์มในโซนหัวหิน':'Add an agri-tourism site, cafe, or farm in the Hua Hin area','🌱 เลือกพันธุ์ไม้ที่จะปลูกลงแปลง':'🌱 Choose a plant to grow','เลือกจากพันธุ์ไม้ที่คุณปลดล็อคแล้ว':'Choose from the plants you have unlocked',
    'สำรวจแล้ว':'Explored','เส้นทางภาพประกอบ ไม่ใช่ตำแหน่งหรือระยะทางจริง · แตะจุดเพื่อดูข้อมูล เช็กอิน และนำทาง':'Illustrated route only, not real positions or distances · Tap a stop for details, check-in, and directions','พิชิตแล้ว':'Completed','รอสำรวจ':'Not visited yet','บันทึก / แชร์พาสปอร์ต':'Save / Share Passport','ไม่มีข้อมูลวันที่เดิม':'No date recorded',
    'ดูแลสวน รดน้ำ 1 ครั้ง':'Water the garden once','เก็บเกี่ยวผลผลิต 1 ครั้ง':'Harvest once','ตอบ Quiz ถูก 2 ข้อ':'Answer 2 quiz questions correctly','เช็กอินสถานที่ใหม่ 1 แห่ง':'Check in at 1 new destination','ภารกิจสำเร็จ!':'Mission complete!','ได้รับรางวัลประจำวัน':'Daily reward received','เปิดกล่องสำเร็จ!':'Chest opened!','ของรางวัลถูกเก็บไว้แล้ว':'Your reward has been saved','กล่องแรกเป็นของขวัญต้อนรับ':'Your first chest is a welcome gift','รางวัลล่าสุด:':'Latest reward:','ตอบ Quiz':'Answer the quiz','รับรางวัลประจำวัน':'Daily reward','เหรียญ':'coins','กล่อง':'chest',
    'ปลูกพืช':'Grow crops','แต่งสวน':'Design garden','กระเป๋า':'Inventory','ร้านค้า':'Shop','เมล็ดพันธุ์':'Seeds','ของตกแต่งสวน':'Garden decor','แปลงปลูก':'Garden plots','ตั้งชื่อ':'Rename','🌱 ปลูกลงแปลง':'🌱 Plant','ซื้อเมล็ด':'Buy seeds','ขาย 1 ชิ้น':'Sell 1','เก็บเกี่ยว':'Harvest','รดน้ำ':'Water','พร้อมเก็บเกี่ยว!':'Ready to harvest!','โตเต็มวัยรับสติกเกอร์':'Mature plants earn a sticker','ไปสวน':'Go to Farm','มีกล่อง':'Chests available','＋':'＋','เล่นมินิเกม & Quiz':'Play Mini Games & Quiz','จับคู่ครบแล้ว!':'All pairs matched!','ถูกต้อง!':'Correct!','ยังไม่ถูก':'Not quite','ข้อต่อไป →':'Next question →','คำถาม':'Question','จับคู่':'Pairs matched','เปิดคู่':'Pairs opened','สวนลุงเหลิม':'Uncle Lerm Orchard','ไร่องุ่นมอนซูน':'Monsoon Valley Vineyard','ชมเกสร คาเฟ่':'Chom Kesorn Café','อนันดา ฟาร์ม':'Ananda Farm',
    'กด':'Tap','เพื่อเปิดเส้นทาง เมื่อเดินทางไปถึงสถานที่จริงในระยะ':'to open directions. When you are within','เมตร':'meters','กดปุ่ม':'Press the button','เพื่อปลดล็อคสติกเกอร์ประจำสถานที่':'to unlock the destination sticker','กดรับดาวจากภารกิจที่สำเร็จ นำดาวมาปลดล็อคพันธุ์ไม้ประจำถิ่น รดน้ำให้เติบโต และนำสติกเกอร์ที่ปลดล็อคมาตกแต่งบัตรนักสำรวจของคุณ':'Claim stars from completed missions to unlock local plants. Water them as they grow, then decorate your Explorer Card with unlocked stickers.','สถานที่ใดในฐานข้อมูลเป็นสวนทุเรียน?':'Which destination in the app is a durian orchard?','ไร่องุ่นมอนซูน':'Monsoon Valley Vineyard','สวนลุงเหลิม':'Uncle Lerm Orchard','ชมเกสร คาเฟ่':'Chom Kesorn Café','อนันดา ฟาร์ม':'Ananda Farm','สวนลุงเหลิมเป็นสวนทุเรียนในโซนป่าละอูตามข้อมูลแอป':'Uncle Lerm is a durian orchard in Pa La-u, according to the app.','การท่องเที่ยวเชิงเกษตรควรทำอย่างไรเมื่อเข้าชมสวน?':'What should you do when visiting an agricultural site?','เด็ดผลไม้เองโดยไม่ขอ':'Pick fruit without asking','เดินนอกเส้นทางที่กำหนด':'Walk outside designated paths','ขออนุญาตก่อนเก็บผลผลิต':'Ask before picking produce','ทิ้งขยะในแปลง':'Leave litter in the garden','ควรขออนุญาตเจ้าของสวนและทำตามข้อกำหนดของสถานที่':'Ask the farm owner first and follow the site rules.','พืชต้องการสิ่งใดในการสังเคราะห์แสง?':'What do plants need for photosynthesis?','แสง น้ำ และคาร์บอนไดออกไซด์':'Light, water, and carbon dioxide','น้ำมัน':'Oil','เกลือปริมาณมาก':'A lot of salt','พลาสติก':'Plastic','พืชใช้พลังงานแสง น้ำ และคาร์บอนไดออกไซด์ในการสังเคราะห์แสง':'Plants use light, water, and carbon dioxide for photosynthesis.','ป้ายในแอปที่บอกว่าสถานที่ยังไม่มีพิกัด ควรทำอย่างไร?':'If a destination has no coordinates in the app, what should you do?','สมมติพิกัดเอง':'Guess the coordinates','เช็กอินจากบ้าน':'Check in from home','ติดต่อตรวจสอบกับสถานที่':'Contact the destination to confirm','เดินทางโดยไม่ตรวจสอบ':'Travel without checking','ควรตรวจสอบพิกัดหรือเส้นทางกับผู้ประกอบการก่อนเดินทาง':'Confirm the coordinates or route with the operator before travelling.',
    'สำเร็จ':'completed',
    'ระบบพร้อมเชื่อมบัญชี ใช้อีเมลเพื่อรับลิงก์ยืนยัน แล้วข้อมูลในเครื่องจะถูกรวมกับข้อมูลออนไลน์โดยพยายามเก็บทั้งสองชุดไว้':'Connect an account with an email confirmation link. Data on this device will be merged with cloud data to keep both sets.','รูปใน My Journal จะถูกเก็บในพื้นที่ส่วนตัวของบัญชีเดียวกัน':'My Journal photos are stored privately in the same account.','ตอนนี้อีเมลในโปรไฟล์ยังเป็นเพียงข้อมูลในเครื่อง จึงยังไม่ทำให้ข้อมูลตามไป iPad โดยอัตโนมัติ':'The email in your profile is only saved on this device, so it will not move your data to your iPad automatically.','ต้องตั้งค่า Supabase URL และ anon key ในไฟล์ sprout-cloud-config.js และสร้างตารางตามไฟล์ตั้งค่าที่ให้มาด้วย จากนั้นจึงเชื่อมอีเมลเพื่อเปิดการซิงก์ได้':'Add the Supabase project URL and public key to sprout-cloud-config.js, then create the table using the provided SQL file. After that, connect your email to turn on sync.','ข้อมูลเดิมยังอยู่ในเครื่องจนกว่าจะเชื่อมระบบสำเร็จ':'Your existing data stays on this device until the sync connection succeeds.','เมื่อกดบันทึก เราจะส่งลิงก์ยืนยันไปที่อีเมล เพื่อเชื่อมข้อมูลข้ามอุปกรณ์ ข้อมูลเดิมในเครื่องจะถูกรวมกับข้อมูลออนไลน์':'When you save, we will email a confirmation link to connect your devices. Existing device data will be merged with cloud data.','ตอนนี้โปรไฟล์และข้อมูลเกมยังบันทึกอยู่ในอุปกรณ์นี้ อีเมลอย่างเดียวไม่ทำให้ข้อมูลซิงก์ไปเครื่องอื่น':'Your profile and game data are saved on this device. An email alone does not sync data to other devices.','รอการยืนยันอีเมลเพื่อเริ่มซิงก์':'Confirm your email to start syncing','ยังไม่ได้ตั้งค่าระบบซิงก์ออนไลน์':'Cloud sync is not configured yet','ส่งลิงก์ยืนยันไม่สำเร็จ · ตรวจ URL และ anon key':'Could not send the confirmation link · Check the project URL and public key',
    'แก้ไขบันทึก':'Edit entry','ลบบันทึก':'Delete entry','ไม่มีของเหลือ หรือสวนเต็มแล้ว':'No items left or the garden is full','จัดวางสำเร็จ!':'Placed successfully!','เหรียญไม่พอ':'Not enough coins','ซื้อสำเร็จ! ไปที่กระเป๋าเพื่อนำไปแต่งสวน':'Purchase complete! Open your inventory to decorate the garden','ผลผลิต 1 ชิ้น · เลือกนำไปแต่งสวนได้':'One produce item · You can use it to decorate the garden','นำผลผลิตไปแต่งสวน':'Use produce to decorate the garden','แตะตัวฉันเพื่อทักทาย หรือหมุนดูรอบตัวได้เลย!':'Tap me to say hello or rotate to see me from every side!','โบกมือ':'Wave','เสียงและดนตรี':'Sound and music','เปิดเพลง':'Turn music on','ปิดเพลง':'Turn music off','ไม่มีเพลง':'No music',
    'ต้นกล้าผักสวนครัว':'Kitchen Garden Seedling','สับปะรดหัวหิน':'Hua Hin Pineapple','ต้นกาแฟสวนป่า':'Forest Coffee Tree','เถาองุ่นมอนซูน':'Monsoon Grape Vine','ต้นทุเรียนป่าละอู':'Pa La-u Durian Tree','ต้นยางนาพิทักษ์ป่าหัวหิน':'Hua Hin Yang-na Forest Guardian','ต้นกล้า':'Seedling','กำลังแตกใบ':'Growing leaves','พร้อมเก็บเกี่ยว':'Ready to harvest','หน่อสับปะรด':'Pineapple shoot','แตกกอเขียว':'Green rosette','สับปะรดหวานฉ่ำ':'Juicy pineapple','ต้นกล้ากาแฟ':'Coffee seedling','พุ่มไม้ร่มรื่น':'Shady shrub','เมล็ดเชอร์รีสุกแดง':'Ripe red coffee cherries','ยอดอ่อนองุ่น':'Young grape shoots','เลื้อยขึ้นค้าง':'Climbing the trellis','พวงองุ่นม่วงสด':'Fresh purple grapes','กล้าทุเรียนป่าละอู':'Pa La-u durian seedling','ยืนต้นแข็งแรง':'Strong mature tree','ทุเรียนป่าละอูออกผล':'Pa La-u durian fruiting','กล้ายางนา':'Yang-na seedling','ไม้ยืนต้นสูงใหญ่':'Tall tree','ไม้ใหญ่คู่ผืนป่า':'Forest canopy tree','ผักสวนครัวพอเพียง':'Sufficiency Kitchen Garden','สับปะรดหวานหัวหิน':'Sweet Hua Hin Pineapple','เมล็ดกาแฟสวนป่า':'Forest Coffee Beans','องุ่นแห่งหุบเขา':'Grapes of the Valley','ทุเรียนทองป่าละอู':'Pa La-u Golden Durian','ผู้พิทักษ์ผืนป่าหัวหิน':'Hua Hin Forest Guardian','พันธุ์ไม้เริ่มต้น ปลูกง่ายเติบโตไวตามแนวทางเกษตรทฤษฎีใหม่':'A beginner-friendly plant that grows quickly using New Theory Agriculture methods.','ผลไม้ขึ้นชื่อของประจวบคีรีขันธ์ รสหวานฉ่ำหอมชื่นใจ':'A famous fruit of Prachuap Khiri Khan, sweet and fragrant.','ไม้ร่มเงาแห่งอะโกร ฟอเรสต้า เติบโตใต้ร่มไม้ใหญ่':'A shade tree at Agro Foresta that grows under larger trees.','เถาองุ่นแห่งหุบเขาหัวหิน ให้ผลผลิตพวงสวยท่ามกลางลมทะเล':'A Hua Hin valley grapevine producing beautiful bunches in the sea breeze.','ราชาผลไม้แห่งห้วยสัตว์ใหญ่ เนื้อเนียนละเอียดกลิ่นหอมละมุน':'The king of fruit from Huai Sat Yai, with smooth flesh and a delicate fragrance.','สัญลักษณ์แห่งความยั่งยืนและการอนุรักษ์ผืนป่าต้นน้ำหัวหิน':'A symbol of sustainability and conservation in Hua Hin’s watershed forest.'
  });
  Object.assign(v40ThaiEnglish, {
    'ก้าวแรกสู่ฟาร์มหัวหิน':'First Steps on a Hua Hin Farm','เปิดอ่านข้อมูลและกิจกรรมของสถานที่ท่องเที่ยว 1 แห่ง':'View details and activities for 1 destination','นักสำรวจแผนที่หัวหิน':'Hua Hin Map Explorer','เปิดดูแผนที่ตำแหน่งที่ตั้งหรือกดนำทางไปยังสถานที่':'Open a destination map or directions','นักวางแผนเส้นทางสีเขียว':'Green Route Planner','บันทึกสถานที่ท่องเที่ยวลงข้อมูลส่วนตัวครบ 3 แห่ง':'Save 3 destinations to your profile','นักเช็กอินเกษตรหัวหิน':'Hua Hin Agri-Explorer','เดินทางไปเช็กอินจริงด้วย GPS ครบ 2 แห่ง':'Visit and GPS check in at 2 destinations','ผู้พิชิตเส้นทางป่าละอู':'Pa La-u Trail Explorer','เดินทางไปเช็กอินจริงด้วย GPS ในโซนป่าละอูครบ 2 แห่ง':'Visit and GPS check in at 2 places in Pa La-u','สายชิมคาเฟ่และไร่องุ่น':'Cafe and Vineyard Fan','เดินทางไปเช็กอินจริงด้วย GPS ที่คาเฟ่หรือไร่องุ่นครบ 2 แห่ง':'Visit and GPS check in at 2 cafes or vineyards','กูรูท่องเที่ยวเชิงเกษตรหัวหิน':'Hua Hin Agri-Tourism Expert','เดินทางไปเช็กอินจริงด้วย GPS ครบ 5 แห่ง':'Visit and GPS check in at 5 destinations'
  });
  Object.assign(v40ThaiEnglish, {
    'เพื่อนร่วมทางของเรา':'Our travel buddy','มีภารกิจรอรับรางวัล':'Missions ready to claim','รายการ':'items','ความสนิท':'Friendship','นักสำรวจ':'Explorer','เหรียญฟาร์ม':'Farm coins','กล่องสมบัติ':'Treasure chests','ไม่สวมหมวก':'No hat','ชุดเดินสวน':'Garden outfit','ให้ไกด์วางแผนเที่ยว':'Ask the guide to plan a trip','คุยเล่นเป็นเพื่อน':'Chat with me','เต้น':'Dance','นอน':'Sleep','หมุนตัว':'Turn around','ลูบหัว':'Pet','ป้อนขนม':'Feed a treat','หมวก / ชุด':'Hat / outfit','ลากตัวละครเพื่อหมุนดูรอบตัว':'Drag the character to rotate it','ตะกร้าขนมของเพื่อนคู่ใจ':'Buddy snack basket','ลากอาหารไปที่ตัวน้อง':'Drag food to your buddy','แตะอาหารแล้วแตะตัวน้อง':'Tap a snack, then tap your buddy','เก็บเกี่ยวหรือเช็กอินเพื่อรับอาหาร':'Harvest or check in to earn snacks','ลากอาหารไปที่ตัวละคร':'Drag food to the character','เลือกอาหารแล้วแตะตัวละคร':'Choose food, then tap the character','เส้นทางมิตรภาพ':'Friendship path','เริ่มต้น':'Starting out','หัวใจ':'hearts','เพื่อปลดล็อก':'to unlock','ต้นกล้านักเดินทาง':'Traveling Sprout','โมจินักสำรวจ':'Explorer Mochi','มะม่วงนักผจญภัย':'Adventurer Mango','ปุยฝ้ายผู้พิทักษ์':'Guardian Cotton','ร่าง':'Form','เพื่อนตัวแรก':'Your first friend','ทั่วไป':'Common','ยังไม่ปลดล็อก':'Not unlocked','ผ้าพันคอและกระเป๋าเดินทาง':'Scarf and travel bag','หายาก':'Rare','ชุดคลุมและเหรียญทอง':'Cloak and gold coins','อีปิก':'Epic','มงกุฎและปีกสีทอง':'Golden crown and wings','ตำนาน':'Legendary','ให้อาหาร':'Feed','ทำภารกิจท่องเที่ยวเพื่อเพิ่มความสนิท':'Complete travel missions to strengthen your friendship','ความสนิทเดิมยังอยู่':'Your friendship progress is saved','ชีวิตในฟาร์ม':'Farm life','เที่ยวหัวหิน':'Explore Hua Hin','ฟาร์มและกิจกรรม':'Farm and activities','ความทรงจำและตัวละคร':'Memories and characters','ออกสำรวจ':'Explore','แผนที่':'Map','ไพ่สุ่มเที่ยว':'Travel dice','สวนปลูกผัก':'Grow crops','เวิร์กช็อป':'Workshop','บัตรและของสะสม':'Cards and collections','ถ่ายภาพและแต่งรูป':'Take and decorate photos','เช็กอินสถานที่จริงเพื่อเติมสมุดการเดินทาง':'Check in at real places to fill your travel journal','เริ่มผจญภัยใน':'Start your adventure in','ขั้นตอน':'steps','ซ่อน':'Hide','เลือกจุดหมาย':'Choose a destination','ทำภารกิจจริง':'Complete real-world missions','ปลดล็อกของพิเศษ':'Unlock special items','วันนี้คุณรู้สึกอย่างไร?':'How are you feeling today?','พบสถานที่':'Places found','สถานที่ท่องเที่ยวทั้งหมด':'All destinations','ดูรายชื่อสถานที่ทั้งหมด':'View all destinations'
  });
  Object.assign(v40ThaiEnglish, {
    'หรือแตะอาหารแล้วแตะตัวน้อง':'Or tap a snack, then tap your buddy','หรือเลือกอาหารแล้วแตะตัวละคร':'Or choose food, then tap the character','อีก':'more','จุดหมาย':'destinations','แห่ง':'places','เส้นทางจริง':'real routes','เลือกความสนใจ':'Choose your interests','ลุ้นจุดหมาย':'Pick a destination','ปลูกและเลี้ยงสัตว์':'Plant crops and raise animals','เป้าหมายและรางวัล':'goals and rewards','เล่นและเรียนรู้':'Play and learn','ปลดล็อกจากทริป':'Unlock through trips','ออกสำรวจ':'Explore places','ดูรายชื่อสถานที่ทั้งหมด':'Browse all destinations','เที่ยวหัวหิน':'Discover Hua Hin','สวนปลูกผัก':'Vegetable garden','พบสถานที่':'Destinations found','สอบถามค่าบริการก่อนเดินทาง':'Ask about fees before visiting','ค้นหาชื่อสถานที่ หรือโซน...':'Search by destination or area...','พักใจสายชิล ร่มรื่น สงบ สโลว์ไลฟ์':'Relax among the trees and enjoy a slower pace','สายชิมผลไม้-คาเฟ่ ทุเรียนป่าละอู องุ่น กาแฟ':'Fruit and cafe lover · durian, grapes, and coffee','เรียนรู้วิถีเกษตร ศูนย์เรียนรู้ เกษตรอินทรีย์':'Learn about farming · learning centers and organic farms','ถ่ายรูปเช็กอิน วิวไร่องุ่น สวนดอกไม้':'Take photos at vineyards and flower gardens','เที่ยวกับครอบครัว เดินง่าย กิจกรรมครบ':'Family trip · easy walks and fun activities','นอนฟาร์มสเตย์ ค้างคืนท่ามกลางขุนเขา':'Stay overnight at a farm among the mountains','พักผ่อนฟาร์มสเตย์กลางธรรมชาติ':'Relax at a farm stay in nature','เดินชมสวนเกษตร':'Walk through the farm garden','พักแรมโฮมสเตย์กลางไร่':'Stay at a farm homestay','ชมสวนผลไม้ป่าละอู':'Explore the Pa La-u orchard','นั่งรถรางชมไร่องุ่น':'Ride the tram through the vineyard','ชิมไวน์และน้ำองุ่นสด':'Taste wine and fresh grape juice','พักผ่อนในสวนเกษตร':'Relax in the farm garden','จิบเครื่องดื่มและอาหารท้องถิ่น':'Enjoy local food and drinks','ศึกษาดูงานเกษตรทฤษฎีใหม่':'Learn about New Theory Agriculture','เรียนรู้การปลูกผักอินทรีย์พื้นที่จำกัด':'Learn to grow organic vegetables in small spaces','เดินชมสวนผลไม้ป่าละอู':'Walk through the Pa La-u orchard','เลือกซื้อทุเรียนและผลไม้ตามฤดูกาล':'Buy durian and seasonal fruit','เรียนรู้แนวคิดเศรษฐกิจพอเพียงและเกษตรอินทรีย์':'Learn about sufficiency economy and organic farming','สอบถามกิจกรรมและผลผลิตกับฟาร์ม':'Ask the farm about activities and produce','ให้อาหาร ลูบหัว และทำภารกิจท่องเที่ยวเพื่อเพิ่มความสนิท':'Feed, pet, and complete travel missions to strengthen your friendship'
  });
  Object.assign(v40ThaiEnglish, {
    'สวนปลูกผักของฉัน':'My Vegetable Garden','ย้ายของตกแต่ง':'Move Decorations','แปลงผัก':'Vegetable Patch','เล้าไก่':'Chicken Coop','ครัวแยม':'Jam Kitchen','บ่อตกปลา':'Fishing Pond','ไก่มุกขาว':'Pearl White Chicken','กระต่ายครีมนม':'Cream Rabbit','ไก่':'Chicken','กระต่าย':'Rabbit','แตะเล่น':'Tap to Play','ขุดดิน':'Dig','หว่าน':'Sow Seeds','รดน้ำ':'Water','เก็บเกี่ยว':'Harvest','สมุดปลา':'Fish Book','สมุดสัตว์สะสม':'Animal Collection','โรงผสมยาบำรุงสวน':'Garden Tonic Workshop','ลานเพื่อนสัตว์':'Animal Friends Yard','ลูกค้าที่มารอซื้อผลผลิต':'Customers Waiting for Produce','แตะเพื่อดูแล':'Tap to care','เลเวลถัดไป':'to the next level','ตั้งชื่อ':'Rename','ชื่อสวน':'Garden name','ซื้อเมล็ด':'Buy seeds','ปลูกเมล็ด':'Plant seeds','กระเป๋า':'Inventory','ของตกแต่งสวน':'Garden Decorations','ร้านเมล็ดพันธุ์':'Seed Shop','ผลผลิต':'Produce','เมล็ด':'Seeds','แปลงปลูก':'Garden plots','เลือกบรรยากาศฟาร์ม':'Choose farm ambience','กลางคืน':'Night','กลางวัน':'Day','ตกปลา':'Fish','เลือกเหยื่อ':'Choose bait','ดูแลสัตว์':'Care for animals','ทำของฝาก':'Make preserves','ย้ายตำแหน่ง':'Move','ซื้อ':'Buy','ขาย':'Sell','สำเร็จ':'completed','ภารกิจประจำวัน':'Daily Missions','เป้าหมายระยะยาว':'Long-term Goals','เก็บปลา':'Catch fish','เก็บปลา 6 ชนิด':'Collect 6 fish species','สะสมบัตรภาพ':'Collect picture cards','เป้าหมาย':'Goal','สวนผัก':'Vegetable garden','อาหาร':'Food','ดูแล':'Care','เลเวล':'Level'
  });
  Object.assign(v40ThaiEnglish, {
    'ขยายฉาก':'Expand view','แปลง':'Plot','หว่านเมล็ด':'Sow seeds','ผักสวนครัว':'Garden vegetables','ผักสวนครัว ·':'Garden vegetables ·','ปรับบรรยากาศฟาร์ม':'Farm ambience','แตะเลือกช่วงเวลาและสภาพอากาศ':'Tap to choose the time and weather','แตะแปลงเพื่อทำขั้นตอนถัดไปโดยอัตโนมัติ':'Tap a plot to move automatically to the next step','แตะบนแปลงโดยตรง':'Tap directly on a plot','วัชพืชเกิดตามเวลาที่เล่นฟาร์ม':'Weeds grow while you play the farm','ไม่ลงโทษตอนปิดแอป':'Nothing is lost when the app is closed','ให้อาหาร / เก็บไข่':'Feed / collect eggs','เก็บไข่':'Collect eggs','ร้านสัตว์':'Animal shop','แลกสัตว์':'Trade for animals','ดาวที่ใช้ได้':'available stars','สะสมจากภารกิจและการเดินทาง':'Earned from missions and trips','ดูรางวัล':'View rewards','ภารกิจดูแลสวนและลูกค้า':'Garden and customer tasks','ถอนวัชพืชสะสม':'Weeds pulled','ต้น':'plants','น้ำยาที่ผสมไว้':'Tonic mixed','ขวด':'bottles','ส่งคำสั่งซื้อวันนี้':'Orders delivered today','ภารกิจเสริม':'Bonus missions','ฟาร์มและการเดินทาง':'Farm and travel','เก็บไข่จากเล้า':'Collect eggs from the coop','ปลูกเมล็ดในแปลง':'Plant seeds in plots','จับปลาด้วยเบ็ด':'Catch a fish with a rod','ออกเที่ยวสถานที่จริง':'Visit a real destination','รับ ':'Claim ',' ดาว':' stars','ตอบ Quiz ถูก':'Answer Quiz questions correctly','เช็กอินสถานที่ใหม่':'Check in at a new destination','กล่อง ':' chest','ใบ':'','ได้รับจากภารกิจและเช็กอิน':'Earned from missions and check-ins','ไม่ใช้เงินจริง':'No real-money purchases','มีกล่อง':'Chests available','กล่องแรกเป็นของขวัญต้อนรับ':'Your first chest is a welcome gift','สะสมมิตรภาพ':'Friendship earned','ชนิด':'species','ดูภารกิจ':'View missions','เปิดกล่องสมบัติ':'Open treasure chest','ออเดอร์ใหม่ทุกวัน':'New orders every day','ออเดอร์':'orders','ราย':'customers','คน':'customers','ยังล็อก':'Locked','ส่งสินค้า':'Deliver order','รอผลผลิต':'Waiting for produce','ปลดล็อก Lv.':'Unlocks Lv.','คาเฟ่พรีเมียม':'Premium cafe','ขอน้ำผลไม้สองชนิด':'Requests two kinds of juice','ร้านกระเช้า':'Gift basket shop','อยากได้แยมกับผลไม้':'Wants jam and fruit','งานสวน':'Garden order','ผักสดและนม':'Fresh vegetables and milk','ร้านกาแฟพิเศษ':'Specialty cafe','กาแฟและนมสด':'Coffee and fresh milk','กระเช้าพิเศษ':'Special gift basket','เทศกาล':'Festival','ผลไม้จากสามสวน':'Fruit from three farms','งานเทศกาล':'Festival order','ไข่เป็ดและปลา':'Duck eggs and fish','ร้านอาหารเช้า':'Breakfast cafe','จัดมื้อเช้าจากฟาร์ม':'Prepare a farm breakfast','ทั่วไป':'Standard','คาเฟ่สวน':'Garden cafe','ทำเครื่องดื่มกับแยม':'Make a drink and jam','ร้านของฝาก':'Gift shop','ของฝากผลไม้':'Fruit gifts','ร้านงานฝีมือ':'Craft shop','วัตถุดิบทำผ้า':'Weaving materials','ร้านริมบ่อ':'Pondside cafe','เมนูปลาและผัก':'Fish and vegetable dishes','ร้านขนมชุมชน':'Community bakery','ขนมไข่เป็ด':'Duck egg treats','คุณยายร้านสลัด':'Grandma’s salad bar','ผักสดพร้อมทำอาหาร':'Fresh vegetables for cooking','รถเข็นน้ำผลไม้':'Juice cart','สับปะรดหวานฉ่ำ':'Sweet pineapple','ครอบครัวนักท่องเที่ยว':'Visiting family','ตะกร้าของสดกลับบ้าน':'Fresh produce basket','ร้านน้ำองุ่น':'Grape juice shop','องุ่นจากสวน':'Farm-grown grapes','นักคั่วกาแฟ':'Coffee roaster','เมล็ดกาแฟจากสวน':'Farm-grown coffee beans','ร้านผลไม้ป่าละอู':'Pa La-u fruit shop','จัดกล่องทุเรียน':'Pack a durian box','กลุ่มปิกนิก':'Picnic group','ของสดกับแยม':'Fresh produce and jam','ร้านเบเกอรี่':'Bakery','นมและไข่สด':'Fresh milk and eggs','ลูกค้าของขวัญฤดูหนาว':'Winter gift customer','ตะกร้าพิเศษ':'Special basket','ร้านอาหารชุมชน':'Community restaurant','ปลาสดจากบ่อ':'Fresh fish from the pond','เพื่อนบ้านรักสวน':'Garden-loving neighbor','ผักสวนครัวและกาแฟ':'Garden vegetables and coffee','จัดเลี้ยงที่ฟาร์ม':'Farm catering','ผลผลิตหลากหลาย':'Assorted produce','ร้านซุปผัก':'Vegetable soup shop','อยากทำซุปสดวันนี้':'Wants fresh soup today','ร้านขนมปัง':'Bakery','ขอไข่สดสำหรับมื้อเช้า':'Requests fresh eggs for breakfast','ป้านิด':'Aunt Nid','พี่ออม':'Aom','คุณแพรว':'Praew','พี่รุ้ง':'Rung','คุณริน':'Rin','คุณวิน':'Win','น้องน้ำหวาน':'Namwan','ป้าสมพร':'Aunt Somphon','คุณต้น':'Ton','น้องพิม':'Pim','พี่ไหม':'Mai','เชฟภูมิ':'Chef Phumi','คุณแม่ข้าวหอม':'Khao Hom’s Mom','คุณยายละไม':'Grandma Lamai','ลุงบุญมี':'Uncle Boonmee','น้องมะลิ':'Mali','พี่ดาว':'Dao','คุณภพ':'Phop','คุณธารา':'Tara','น้องฝน':'Fon','พี่ฟ้า':'Fah','คุณคริส':'Chris','คุณนนท์':'Non','คุณกานต์':'Karn','คุณอิง':'Ing','น้องขิม':'Khim','สับปะรด':'Pineapple','องุ่น':'Grapes','ทุเรียน':'Durian','ไข่เป็ด':'Duck eggs','ไข่ไก่':'Chicken eggs','นม':'Milk','แยม':'Jam','ปลา':'Fish','กาแฟ':'Coffee','ขนกระต่าย':'Rabbit fur','ขนแกะ':'Sheep wool','VIP':'VIP','นะคะ':'','ปลดล็อก':'Unlock','ขอ':'Requests','รอ':'Waiting','ส่ง':'Deliver','ตอบถูก':'Correct answers','ท่องเที่ยว':'Travel','ดาวสะสมทั้งหมดของคุณ':'Your total stars','ดวง':'stars','กดรับ':'Claim'
  });
  Object.assign(v40ThaiEnglish, {
    'ฟาร์มต้นกล้า':'SPROUT FARM','สวนสร้างสรรค์':'ORCHARD ATELIER','เพื่อนในฟาร์ม':'FARM FRIENDS','ร้านฟาร์ม':'FARM SHOP','ออเดอร์ประจำวัน':'DAILY ORDERS','เพื่อนร่วมทางของคุณ':'YOUR TRAVEL BUDDY','เดินทางเพื่อเติบโต':'TRAVEL TO GROW','หัวใจที่ใช้ได้':'available hearts','ที่ใช้ได้':'available','แลกสัตว์ฟาร์ม':'Trade for farm animals','ดูแลสวน':'Garden care','แปลงผัก':'Vegetable plot','ผู้เยี่ยมชม':'Guest','ต้น':'plants','ขวด':'bottles','เหรียญ':'coins','สะสม':'Collected','เพื่อปลดล็อก':'to unlock','เพื่อเติบโต':'to grow','หัวหิน':'Hua Hin','หัวหิน · เดินทางเพื่อเติบโต':'HUA HIN · TRAVEL TO GROW'
  });
  Object.assign(v40ThaiEnglish, { 'รับ':'Claim','วิธีใช้งาน':'How to use' });
  Object.assign(v40ThaiEnglish, {
    'เก็บเกี่ยวผลผลิต 1 ครั้ง':'Harvest produce once','มีกล่อง':'Chests available:','เครื่องมือทำสวน':'Garden tools','ปุ่มแปลงสำรอง':'Extra plot buttons','ตามเวลา':'Automatic','ไปฟาร์ม':'Go to Farm','ภารกิจลับดาว':'Secret Star Missions','ทำภารกิจเพื่อสะสมดาวนักสำรวจ':'Complete missions to earn Explorer Stars'
  });
  Object.assign(v40ThaiEnglish, {
    'นักสำรวจหัวหิน':'Hua Hin Explorer','เปลี่ยนรูปโปรไฟล์':'Change profile picture','เปลี่ยนรูปโปรไฟล์: ไม่ได้เลือกไฟล์ใด':'Change profile picture: No file selected',
    'แก้ไขชื่อ ✎':'Edit name ✎','แก้ไขชื่อ':'Edit name','เช็กอิน':'Check-ins','รายการถูกใจ':'Favorites','คอลเลกชัน':'Collections',
    'หมวกและชุดแยกกัน':'Hats and outfits are managed separately.','หมวกและชุด':'Hats & Outfits','ชนิดที่ค้นพบ':'Species discovered',
    'สัตว์ฟาร์ม · แลกด้วยดาว':'Farm animals · redeem with stars','ของสะสมทั้งหมด':'All collectibles','แยม · ไอเทม · ตราสะสม':'Jam · items · badges',
    'การตั้งค่าแอป':'App settings','เสียงเอฟเฟกต์ · การแสดงผล · ข้อมูล':'Sound effects · display · information','การตั้งค่า':'Settings',
    'สมุดภาพของฉัน':'My Albums','สมุดความทรงจำของฉัน':'My memory book','หน้าบันทึก':'journal pages','แถบภาพ':'photo strips',
    'ยังไม่มีสถานที่ที่บันทึกไว้ กดหัวใจ ❤️ ที่สถานที่ที่สนใจเพื่อเก็บไว้ในข้อมูลส่วนตัวได้เลย':'No saved places yet. Tap the heart on any destination to add it to your profile.',
    'เพิ่มสถานที่':'Add a destination','ดาวสะสมทั้งหมดของคุณ':'Your total stars','ปลูกเมล็ด':'Plant seeds','ขุดดิน':'Till the soil',
    'หว่านเมล็ด':'Sow seeds','เครื่องมือ':'Tools','เคลมรางวัล':'Claim reward','สำเร็จแล้ว':'Completed',
    'ไม่ได้เลือกไฟล์ใด':'No file selected','No file selected':'ยังไม่ได้เลือกไฟล์','หัวหิน · ท่องเที่ยว เพื่อเติบโต':'HUA HIN · TRAVEL TO GROW',
    'ออกเดินทาง เช็กอิน เก็บภาพ และเรียนรู้':'Travel, check in, take photos, and learn.',
    'เปิดแผนที่และ GPS':'Open the map and GPS','สุ่มเลือกสถานที่':'Pick a random destination','แผนที่นักเดินทาง':'Explorer Map',
    'เช็กอินจริงครั้งแรก รับขนมเพื่อนคู่ใจ 2 ชิ้น พร้อมรางวัลเดิม':'Complete your first real check-in to earn 2 buddy treats and the usual rewards.',
    'เปิดแผนที่ถนน / GPS':'Open road map / GPS','เปิดเมฆแล้ว':'Fog cleared','ตราผจญภัย':'Adventure badges',
    'วางแผนกับไกด์':'Plan with the guide','เลือกสถานที่ (14 places)':'Choose a destination (14 places)',
    'โหลดแผนที่ถนน':'Load road map','ดูทุกหมุด':'View all pins','รายชื่อสถานที่':'Destination list','พิกัดสำรอง':'Backup coordinates',
    'รายชื่อสถานที่ · แผนที่ยังไม่แสดง':'Destination list · map not shown','กำลังโหลดแผนที่ถนนจริง…':'Loading the road map…',
    'พิกัดอ้างอิง · ตรวจสอบหมุดต้นทางก่อนเดินทาง':'Reference coordinates · verify the map pin before travelling.',
    'พิกัดประมาณการ ยังต้องยืนยันหมุดจริงก่อนเช็กอิน':'Estimated coordinates · verify the exact location before checking in.',
    'รายละเอียด / GPS':'Details / GPS','หมุดต้นทาง Google Maps ↗':'Original Google Maps pin ↗',
    'พิกัดอ้างอิงยังต้องตรวจสอบหน้างาน':'Verify reference coordinates on site','GPS ใช้ระยะเส้นตรง':'GPS uses straight-line distance',
    'เส้นทางแห่งหมอก':'Explorer Trail','ชื่อทุกสถานที่มองเห็นได้ · เช็กอินจริงเพื่อเปิดหมอก · ทำ 3 ภารกิจเพื่อรับตราพิเศษ':'Discover destinations, check in to reveal the map, and complete 3 missions to earn a special badge.',
    'เส้นทางภาพประกอบ ไม่ใช่ถนนจริง':'Illustrated route, not a real road map','ยังไม่ค้นพบ':'Undiscovered','แตะเพื่อดูภารกิจ':'Tap to view missions',
    'ภาพ':'Photo','ทริปพิเศษหลายจุดหมาย · เปิดดูเมื่อพร้อม':'Multi-stop trips · coming soon','สมุดภารกิจ 14 destinations':'14-Destination Mission Journal',
    'เที่ยวจริง + เก็บภาพบรรยากาศ (บันทึกด้วยตัวเอง) เพื่อรับรางวัลเสริมครั้งเดียวต่อจุดหมาย':'Visit a destination and save a photo of your trip to earn a one-time bonus reward.',
    'ดูรายละเอียด':'View details','รับสติกเกอร์':'Earn a sticker','ทั้งหมด':'All',
    'พักใจสายชิล':'Relax and unwind','ร่มรื่น สงบ สโลว์ไลฟ์':'Shady, peaceful, and unhurried',
    '389 หมู่ 5 ต.ทับใต้ อ.หัวหิน จ.ประจวบคีรีขันธ์ 77110':'389 Moo 5, Thap Tai Subdistrict, Hua Hin District, Prachuap Khiri Khan 77110',
    '542 หมู่ 3 บ้านทุ่งยาว ซอยเจริญทรัพย์ ต.ทับใต้ อ.หัวหิน จ.ประจวบคีรีขันธ์ 77110':'542 Moo 3, Ban Thung Yao, Charoen Sap Soi, Thap Tai Subdistrict, Hua Hin District, Prachuap Khiri Khan 77110',
    '146 ต.ทับใต้ อ.หัวหิน จ.ประจวบคีรีขันธ์ 77110 (GVQX+W59)':'146 Thap Tai Subdistrict, Hua Hin District, Prachuap Khiri Khan 77110 (GVQX+W59)',
    'สายชิมผลไม้-คาเฟ่':'Fruit and café hopping','ทุเรียนป่าละอู':'Pa La-u durian','เรียนรู้วิถีเกษตร':'Discover local farming',
    'ศูนย์เรียนรู้ เกษตรอินทรีย์':'Learning centers and organic farms','เกษตรอินทรีย์':'Organic farming','ถ่ายรูปเช็กอิน':'Photo-worthy stops','วิวไร่องุ่น สวนดอกไม้':'Vineyard views and flower gardens','วิวไร่องุ่น':'Vineyard views','สวนดอกไม้':'Flower gardens',
    'เที่ยวกับครอบครัว':'Family outings','เดินง่าย กิจกรรมครบ':'Easy walks and activities for all','นอนฟาร์มสเตย์':'Farm stays',
    'ค้างคืนท่ามกลางขุนเขา':'Stay overnight among the mountains','☀️ แดดอ่อน':'☀️ Mild sunshine','🌅 เย็น':'🌅 Evening','🌧️ ฝนตก':'🌧️ Rain',
    'เพื่อนคู่ใจ แตะเพื่อป้อนอาหารที่เลือก':'Travel buddy. Tap to feed the selected treat.',
    'บ้านพักไม้ไผ่และภูเขา':'Bamboo house and mountain views','บรรยากาศสวนทุเรียนไร่ทิพย์โอชาคีรี':'Rai Thip Ocha Khiri durian orchard',
    'วิวไร่องุ่นและภูเขา':'Vineyard and mountain views','ภาพมุมสูงของไร่พลิศา':'Aerial view of Rai Phlisa',
    'อาคารศูนย์เรียนรู้และรถ Land Rover':'Learning center and Land Rover','ทุเรียนเต็มเข่งพร้อมชื่อสวนลุงเหลิม':'Durian basket at Uncle Lerm’s orchard',
    'ป้ายสวนสมชายป่าละอูท่ามกลางแสงอาทิตย์':'Suan Somchai Pa La-u sign in the sunlight','ซุ้มองุ่นและม้านั่งไม้':'Grape arbor and wooden bench',
    'พวงองุ่นบนค้างในโรงเรือน':'Grapes growing under a greenhouse trellis','อาคารคาเฟ่สีเหลืองและสวนดอกไม้':'Yellow café building and flower garden',
    'แปลงผักและบรรยากาศคาเฟ่':'Vegetable beds at the café','ป้ายทางเข้าบ้านไร่ธรรมโชติ':'Baan Rai Thammachot entrance sign',
    'ป้ายพรานพอเพียงและตู้ขนมอบ':'Pranporpiang Farm sign and bakery cabinet'
  });
  Object.assign(v40ThaiEnglish, {
    'เลือกสถานที่':'Choose a destination','พิกัดอ้างอิง Plus Code':'Plus Code reference coordinates',
    'โปรดตรวจสอบว่าฟาร์มยังเปิดบริการ':'Confirm the farm is still open before visiting','ภาพปก':'cover photo',
    'ทุกการเดินทาง คือเรื่องราวที่น่าสะสม':'Every journey becomes a story worth saving.',
    'ยังไม่พบตราประทับ':'No stamps yet','ออกเดินทางเพื่อปลดล็อก':'Travel to unlock more',
    'ดูภารกิจและของรางวัล':'View missions and rewards','เปิดบันทึกภาพของสถานที่':'Open destination photo journal',
    '‹ ก่อนหน้า':'‹ Previous','ถัดไป ›':'Next ›','แชร์พาสปอร์ต':'Share Passport',
    'ดาวน์โหลดใบประกาศนักสำรวจ':'Download Explorer Certificate','บัตรนักสำรวจ & สติกเกอร์':'Explorer Card & Stickers',
    'แต่งบัตรและสะสมตราแห่งการเดินทางของคุณ':'Customize your card and collect travel stamps.',
    '🌱 นักเดินทางมือใหม่หัวหิน':'🌱 Hua Hin Rookie Explorer','แปลงที่ปลูก':'Planted plots',
    'บ้านไร่ในม่านหมอก':'Farmhouse in the Mist','ขุนเขาโอชาคีรี':'Ocha Khiri Hills','พวงองุ่นมอนซูน':'Monsoon Grapes',
    'ใบไม้แห่งไร่พลิศา':'Rai Phlisa Leaf','กาแฟกลางสวนป่า':'Forest Garden Coffee','ปราชญ์เกษตรพอเพียง':'Sufficiency Farming Expert',
    'ราชาทุเรียนป่าละอู':'Pa La-u Durian King','ตะกร้าผลไม้สวนสมชาย':'Somchai Orchard Fruit Basket',
    'น้ำองุ่นบ้านไร่':'Baan Rai Grape Juice','แทรกเตอร์อนันดาฟาร์ม':'Ananda Farm Tractor','บุปผาชมเกสร':'Chom Kesorn Blossoms',
    'นกแก้วพารอทไดซ์':'Parrotdise Parrot','กาแฟบ้านไร่ธรรมโชติ':'Baan Rai Thammachot Coffee','น้ำผึ้งพรานพอเพียง':'Pranporpiang Honey',
    'เก็บเกี่ยวผลผลิตชนิดนี้ในฟาร์ม':'Harvest this crop on your farm','สำรวจครบ 14 Destination':'Visit all 14 destinations','สำรวจครบ 14 สถานที่':'Visit all 14 destinations',
    'สมุดภารกิจ':'Mission Journal','☀️ แดดอ่อน':'☀️ Mild sunshine','🌅 เย็น':'🌅 Evening','🌧️ ฝนตก':'🌧️ Rain'
  });
  Object.assign(v40ThaiEnglish, {
    'มุมมองฟาร์ม 3D ↻':'3D farm view ↻','คอลเลกชันไก่':'Chicken collection','ร้านของแรร์':'Rare item shop','แตะวัตถุเพื่อเล่น':'Tap an object to play','เปิดโหมดแต่งสวน':'Enter garden design mode',
    'เปิดเสียงเอฟเฟกต์':'Turn sound effects on','ปิดเสียงเอฟเฟกต์':'Turn sound effects off','เปิดเสียงเอฟเฟกต์แล้ว':'Sound effects are on','ปิดเสียงเอฟเฟกต์แล้ว':'Sound effects are off',
    '12 วินาที · เมล็ดละ 3 coins':'12 sec · 3 coins per seed','30 วินาที · เมล็ดละ 6 coins':'30 sec · 6 coins per seed','45 วินาที · เช็กอินสวนที่เกี่ยวข้องเพื่อซื้อ':'45 sec · Check in at the matching garden to buy','60 วินาที · เช็กอินสวนที่เกี่ยวข้องเพื่อซื้อ':'60 sec · Check in at the matching garden to buy','40 วินาที · เช็กอินสวนที่เกี่ยวข้องเพื่อซื้อ':'40 sec · Check in at the matching garden to buy',
    'คอลเลกชันแต่งสวนใหม่':'New Garden Decor Collection','รางวัลเฉพาะการเที่ยว':'Travel-exclusive reward','ทำภารกิจเพื่อปลดล็อก':'Complete missions to unlock','ดูร้านไก่สะสม · 4 สายพันธุ์':'View chicken collection · 4 breeds','ร้านสะสมของตกแต่ง':'Garden Decor Shop','มีตั้งแต่ของทั่วไปจนถึงตำนาน · ซื้อแล้วนำไปวางในสวนจากกระเป๋า':'From everyday finds to legendary pieces · Buy items, then place them from your inventory','แลกด้วยเหรียญ':'Redeem with coins','เรือนกระจก':'Greenhouse','ร้านไก่สะสม':'Chicken Collection Shop',
    'บ่อน้ำ':'Pond','รั้วไม้':'Wooden Fence','บ้านฟาร์ม':'Farmhouse','แปลงดอกไม้':'Flower Bed','กังหันลม':'Windmill','ชิงช้าไม้':'Wooden Swing','โคมไฟสวนดอกบัว':'Lotus Garden Lantern','ซุ้มกุหลาบ':'Rose Arbor','น้ำพุคริสตัล':'Crystal Fountain','ศาลาจันทรา':'Moonlight Gazebo','ปราสาทดอกไม้ทอง':'Golden Flower Castle','ต้นไม้ดวงดาว':'Star Tree','สวนกุหลาบพาสเทล':'Pastel Rose Garden','ม้านั่งปิกนิก':'Picnic Bench','สะพานสวนเทพนิยาย':'Fairytale Garden Bridge','บ้านผึ้งทอง':'Golden Beehive House','เรือนกระจกอัญมณี':'Gem Greenhouse','ศาลาพระจันทร์':'Moon Gazebo','ปราสาทฤดูเก็บเกี่ยว':'Harvest Castle','ซุ้มองุ่นแห่งหัวหิน':'Hua Hin Grape Arbor','ต้นทุเรียนทอง':'Golden Durian Tree','คาเฟ่จิ๋วกลางสวน':'Tiny Garden Café','บ้านพักนักเดินทาง':'Traveler’s Cottage','เรือนเพาะชำพอเพียง':'Sufficiency Nursery','ศาลาผลไม้ท้องถิ่น':'Local Fruit Pavilion'
  });
  Object.assign(v40ThaiEnglish, {
    'เปิดม่านเข้าตู้ถ่ายรูป':'Enter the photo booth','ภาพตัวอย่าง · 1 / 2 / 4 shots':'Preview · 1 / 2 / 4 shots','วันที่เดินทาง':'Travel date','ความรู้สึกของทริปนี้':'How did this trip feel?',
    'ผ่อนคลาย':'Relaxed','มีความสุข':'Happy','ตื่นเต้น':'Excited','อบอุ่น':'Warm','ประทับใจ':'Memorable','สงบ':'Peaceful','บันทึกบรรยากาศ':'Trip notes','อัลบั้มการเดินทาง':'Travel album','ทุกสถานที่':'All destinations',
    'ภาพถ่ายและบันทึกเป็นส่วนตัว ไม่อัปโหลดขึ้นอินเทอร์เน็ต':'Photos and notes stay private on this device.',
    'แผนที่ถนน · OpenFreeMap':'Road map · OpenFreeMap','เส้นทางภารกิจเชิงเกษตร':'Agri-tourism mission routes','ปลดล็อกของแต่งฟาร์มเฉพาะจุดหมาย ไม่สามารถซื้อด้วยเหรียญได้':'Unlock destination-exclusive farm décor. These items cannot be bought with coins.',
    'ตามหาราชาแห่งผลไม้':'The Fruit King’s Trail','เส้นทางนักชิม':'Foodie Trail','นักเรียนรู้วิถีเกษตร':'Farm Learning Trail','พักใจกลางขุนเขา':'Mountain Retreat Trail',
    'ใช้งานได้ทันทีโดยไม่ต้องล็อคอิน (บันทึกในเครื่อง)':'Ready to use without signing in (saved on this device)','บัตรและการเดินทาง':'Cards and travel','บัตรนักสำรวจ':'Explorer Card','ปรับธีมและสติกเกอร์':'Customize themes and stickers','คอลเลกชันและการตั้งค่า':'Collections and settings','ความสำเร็จ':'Achievements','ตู้เสื้อผ้า':'Wardrobe','ชุดมาสคอต':'Mascot outfits','ของสะสม':'Collectibles'
  });
  Object.assign(v40ThaiEnglish, {
    'การเดินทางเล็ก ๆ ของฉัน':'My Little Journey',
    'ผู้เยี่ยมชม':'Guest',
    'เวิร์กช็อปจากสถานที่จริง':'Real-world workshops',
    'ตะกร้ารับผลไม้':'Fruit-catching basket',
    'ลากตะกร้ารับผลไม้ 25 วินาที · รับต่อเนื่องเพื่อคอมโบ':'Move the basket to catch fruit for 25 seconds. Catch fruit in a row to build a combo.',
    'เริ่มเกม / เล่นใหม่':'Start / Restart',
    'เกมในฟาร์ม':'Farm Arcade',
    'เก็บผลไม้ให้ทัน':'Harvest Rush',
    'จับคู่ผลไม้':'Fruit Memory',
    'ตอบคำถามเกษตร':'Farm Quiz',
    'เทศกาลเก็บเกี่ยว':'Harvest Festival',
    'แบบทดสอบ':'Quiz',
    'เล่นมินิเกมและตอบคำถาม':'Play Mini Games and take the quiz',
    '7 เกมและแบบทดสอบความรู้ · เล่นเพื่อเรียนรู้และรับขนมให้เพื่อนร่วมทาง':'7 games and a quiz · Play, learn, and earn treats for your travel buddy'
  });
  var v40ShortThaiTerms = ['รับ','ต้น','ขวด','เหรียญ','สะสม'];
  var v40EnglishThai = {};
  var v40KeepEnglishTerms = { Passport:true, 'My Journal':true };
  Object.keys(v40ThaiEnglish).forEach(function (thai) {
    var english = v40ThaiEnglish[thai];
    if (english && !v40KeepEnglishTerms[english] && !Object.prototype.hasOwnProperty.call(v40EnglishThai, english)) v40EnglishThai[english] = thai;
  });
  v40EnglishThai['HUA HIN · TRAVEL TO GROW'] = 'หัวหิน · เดินทางเพื่อเติบโต';
  Object.assign(v40EnglishThai, {
    'Take a Photo':'ถ่ายรูป','Upload Photo':'อัปโหลดรูป',
    'MY TRAVEL SCRAPBOOK':'สมุดภาพท่องเที่ยวของฉัน','PHOTOBOOTH':'ตู้ถ่ายรูป','PHOTO BOOTH':'ตู้ถ่ายรูป',
    'Dear Journal…':'ถึงสมุดบันทึก…','Preview · 1 / 2 / 4 shots':'ตัวอย่างภาพ · 1 / 2 / 4 รูป',
    'MY JOURNAL':'สมุดบันทึกของฉัน',
    'Guest':'ผู้เยี่ยมชม',
    'ภาพตัวอย่าง · 1 / 2 / 4 shots':'ภาพตัวอย่าง · 1 / 2 / 4 รูป',
    'VERSION 4.0':'เวอร์ชัน 4.0',
    'MY LITTLE JOURNEY':'การเดินทางเล็ก ๆ ของฉัน',
    'ADVENTURE MAP':'แผนที่ผจญภัย',
    'EXPLORER PROFILE':'โปรไฟล์นักสำรวจ',
    'EXPLORER COLLECTION':'คอลเลกชันนักสำรวจ',
    'EXPLORER CARD':'บัตรนักสำรวจ',
    'SPROUT TRAILS · HUA HIN':'SPROUT TRAILS · หัวหิน',
    'SPROUT TRAILS · EXPLORER':'SPROUT TRAILS · นักสำรวจ',
    'HUA HIN · THAILAND':'หัวหิน · ประเทศไทย',
    'FARM ARCADE':'โซนเกมฟาร์ม','HARVEST RUSH':'เก็บผลไม้ให้ทัน',
    'Fruit Memory':'จับคู่ผลไม้','FRUIT MEMORY':'จับคู่ผลไม้',
    'Agro Quiz':'ตอบคำถามเกษตร','AGRO QUIZ':'ตอบคำถามเกษตร',
    'HARVEST FESTIVAL':'เทศกาลเก็บเกี่ยว','SECRET QUESTS':'ภารกิจลับ',
    'Quiz':'แบบทดสอบ','QUIZ':'แบบทดสอบ',
    'เล่นมินิเกม & Quiz':'เล่นมินิเกมและตอบคำถาม',
    'ตอบ Quiz ถูก 2 ข้อ':'ตอบคำถามถูก 2 ข้อ',
    'เริ่มเกม / เล่นใหม่':'เริ่มเกม / เล่นใหม่',
    'เวิร์กช็อปจากสถานที่จริง':'กิจกรรมเวิร์กช็อปจากสถานที่จริง',
    'ตะกร้ารับผลไม้':'ตะกร้าเก็บผลไม้',
    'ลากตะกร้ารับผลไม้ 25 วินาที · รับต่อเนื่องเพื่อคอมโบ':'ขยับตะกร้าไปรับผลไม้ภายใน 25 วินาที เก็บผลไม้ต่อเนื่องเพื่อทำคอมโบ',
    'ใช้ลูกศรซ้ายขวาหรือลากตะกร้า':'ขยับตะกร้าด้วยปุ่มลูกศรซ้ายและขวา หรือลากตะกร้า',
    '7 เกม + Quiz · เล่นเพื่อเรียนรู้และรับขนมเพื่อนเดินทาง':'7 เกมและแบบทดสอบความรู้ · เล่นเพื่อเรียนรู้และรับขนมให้เพื่อนร่วมทาง'
  });
  Object.assign(v40EnglishThai, {
    'Version 4.0':'เวอร์ชัน 4.0','Level':'เลเวล','LEVEL':'เลเวล','Guest':'ผู้เยี่ยมชม',
    'Farm Arcade':'โซนเกมฟาร์ม','Harvest Rush':'เก็บผลไม้ให้ทัน',
    'Fruit Memory':'จับคู่ผลไม้','Farm Quiz':'ตอบคำถามเกษตร','Harvest Festival':'เทศกาลเก็บเกี่ยว',
    'Real-world workshops':'กิจกรรมเวิร์กช็อปจากสถานที่จริง',
    'Fruit-catching basket':'ตะกร้าเก็บผลไม้',
    'Move the basket to catch fruit for 25 seconds. Catch fruit in a row to build a combo.':'ขยับตะกร้าไปรับผลไม้ภายใน 25 วินาที เก็บผลไม้ต่อเนื่องเพื่อทำคอมโบ',
    'Use the left and right arrow keys, or drag the basket.':'ใช้ปุ่มลูกศรซ้ายและขวา หรือลากตะกร้า',
    'Start / Restart':'เริ่มเกม / เล่นใหม่',
    'Play Mini Games and take the quiz':'เล่นมินิเกมและตอบคำถาม',
    '7 games and a quiz · Play, learn, and earn treats for your travel buddy':'7 เกมและแบบทดสอบความรู้ · เล่นเพื่อเรียนรู้และรับขนมให้เพื่อนร่วมทาง',
    'Quiz':'แบบทดสอบ','QUIZ':'แบบทดสอบ'
  });
  Object.assign(v40ThaiEnglish, {
    'ใช้ลูกศรซ้ายขวาหรือลากตะกร้า':'Use the left and right arrow keys, or drag the basket.',
    'สวนสนุกนักเกษตร':'Farm Game Arcade',
    '7 เกม + Quiz · เล่นเพื่อเรียนรู้และรับขนมเพื่อนเดินทาง':'7 games + a quiz · Play to learn and earn treats for your travel buddy.',
    'เปิดเสียงได้จากไอคอนลำโพงด้านบน · ไม่มีการใช้เงินจริง':'Use the speaker button above to turn sound effects on or off. No in-app purchases.',
    'ตลาดคัดผลไม้':'Fruit Sort','คัดให้ตรงตะกร้าใน 30 วินาที':'Sort fruits into the right basket in 30 seconds.',
    'ปิดเกม':'Close game',
    'พิทักษ์สวน':'Garden Defender','แตะแมลงศัตรูพืช หลีกเลี่ยงผึ้ง':'Tap crop pests, but leave the bees alone.',
    'ต่อท่อน้ำ':'Water Pipe Puzzle','หมุนท่อให้เชื่อมจากถังถึงแปลง':'Connect the pipes from the tank to the garden.',
    'ผึ้งนักผสมเกสร':'Busy Bee','จำเส้นทางและพาผึ้งไปตามลำดับ':'Remember the route, then guide the bee in order.',
    'ร้านผลไม้':'Fruit Stand','จัดผลไม้ตามออเดอร์ลูกค้า':'Fill each customer’s order with the right fruit.',
    'ผลไม้บนสายพาน · เลือกตะกร้าที่ตรงกัน':'Fruit on the conveyor belt · choose the matching basket.',
    'แตะแมลงสีเขียว ไม่แตะผึ้งช่วยผสมเกสร':'Tap the pests, but leave the bees alone.',
    'ถังน้ำเข้าจากซ้ายบน → ออกขวาล่าง · แตะเพื่อหมุนท่อ':'Water flows in from the top left and out at the bottom right. Tap a pipe to rotate it.',
    'จำตัวเลขบนดอกไม้ตามลำดับ':'Memorize the numbers on the flowers in order.',
    'แตะดอกไม้ตามลำดับที่จำได้':'Tap the flowers in the order you memorized.',
    'ใบสั่งซื้อ · แตะผลไม้ให้ครบตามจำนวน':'Customer order · tap each fruit until you have the right amount.',
    'ส่งตะกร้าให้ลูกค้า':'Send the order to the customer','จัดใหม่':'Reset',
    'ต้นทาง':'Start','ปลายทาง':'Finish','สับปะรด':'Pineapple','องุ่น':'Grapes','สตรอว์เบอร์รี':'Strawberries',
    'เยี่ยม! โบนัสคอมโบ +1':'Great! Combo bonus +1.','ถูกต้อง!':'Correct!','ลองอีกครั้งนะ':'Try again.',
    'ผึ้งช่วยผสมเกสร อย่าจับผึ้งนะ':'Bees help pollinate. Don’t tap them.',
    'น้ำไหลถึงแปลงแล้ว!':'Water reached the garden!','ต่อทางน้ำให้ถึงปลายทาง':'Connect the pipes to reach the outlet.',
    'ผสมเกสรครบแล้ว!':'Pollination complete!','ลองจำเส้นทางอีกครั้ง':'Try memorizing the route again.',
    'ลูกค้ารับตะกร้าแล้ว!':'Order delivered!','จำนวนยังไม่ตรงใบสั่ง':'The order doesn’t match yet.',
    'รอบนี้ไม่มีรางวัลเพิ่ม':'No extra reward this round.','ได้รับ 6 เหรียญ · 3 XP · ขนมมาสคอต 1 ชิ้น':'You earned 6 coins, 3 XP, and a buddy treat.',
    'ทำคะแนนอย่างน้อย':'Score at least','เพื่อรับรางวัล':'to earn a reward','สถิติสูงสุด':'Best score'
  });
  Object.assign(v40EnglishThai, {
    'Farm Game Arcade':'สวนสนุกนักเกษตร',
    '7 games + a quiz · Play to learn and earn treats for your travel buddy.':'7 เกมและแบบทดสอบ · เล่นเพื่อเรียนรู้และรับขนมให้เพื่อนร่วมทาง',
    'Use the speaker button above to turn sound effects on or off. No in-app purchases.':'เปิดเสียงเอฟเฟกต์หรือปิดได้จากปุ่มรูปลำโพงด้านบน ไม่มีการซื้อภายในแอป',
    'Fruit Sort':'ตลาดคัดผลไม้','Sort fruits into the right basket in 30 seconds.':'คัดผลไม้ลงตะกร้าให้ถูกชนิดภายใน 30 วินาที',
    'Garden Defender':'พิทักษ์สวน','Tap crop pests, but leave the bees alone.':'แตะแมลงศัตรูพืช แต่อย่าแตะผึ้ง',
    'Water Pipe Puzzle':'ต่อท่อน้ำ','Connect the pipes from the tank to the garden.':'หมุนท่อให้น้ำไหลจากถังไปถึงแปลงผัก',
    'Busy Bee':'ผึ้งนักผสมเกสร','Remember the route, then guide the bee in order.':'จำเส้นทางแล้วพาผึ้งไปตามลำดับ',
    'Fruit Stand':'ร้านผลไม้','Fill each customer’s order with the right fruit.':'จัดผลไม้ให้ตรงตามรายการสั่งซื้อของลูกค้า','Close game':'ปิดเกม',
    'Reward once per game per day when you meet the goal. Play again to beat your best score.':'รับรางวัลได้วันละหนึ่งครั้งต่อเกมเมื่อผ่านเกณฑ์ เล่นซ้ำเพื่อทำสถิติให้ดีขึ้น'
  });
  Object.assign(v40ThaiEnglish, {
    'รางวัลเกมละ 1 ครั้งต่อวันเมื่อผ่านเกณฑ์ · เล่นซ้ำเพื่อทำสถิติได้':'Reward once per game per day when you meet the goal. Play again to beat your best score.'
  });
  var v40PlaceNames = [];
  try {
    if (typeof allPlaces === 'function') allPlaces().forEach(function (place) {
      if (place && place.nameTh && place.nameEn) {
        v40ThaiEnglish[place.nameTh] = place.nameEn;
        v40EnglishThai[place.nameEn] = place.nameTh;
        v40PlaceNames.push([place.nameTh, place.nameEn]);
      }
    });
  } catch (_) {}
  var v40EnglishPhrases = Object.keys(v40ThaiEnglish).filter(function (phrase) { return phrase.length > 3 || v40ShortThaiTerms.indexOf(phrase) >= 0; }).sort(function (a, b) { return b.length - a.length; });
  var v40ThaiPhrases = Object.keys(v40EnglishThai).filter(function (phrase) { return phrase.length > 3; }).sort(function (a, b) { return b.length - a.length; });

  function v40CurrentLanguage() {
    try { return localStorage.getItem(v40LanguageKey) === 'en' ? 'en' : 'th'; } catch (_) { return 'th'; }
  }

  function v40ReplacePhrase(text, phrase, replacement) {
    var escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (/[A-Za-z]/.test(phrase)) {
      return text.replace(new RegExp('(^|[^A-Za-z0-9])' + escaped + '(?=$|[^A-Za-z0-9])', 'gi'), function (_, before) { return before + replacement; });
    }
    return text.replace(new RegExp('(^|[^\\u0E00-\\u0E7F])' + escaped + '(?=$|[^\\u0E00-\\u0E7F])', 'g'), function (_, before) { return before + replacement; });
  }

  function v40TranslateValue(value) {
    if (!value) return value;
    var leading = (value.match(/^\s*/) || [''])[0];
    var trailing = (value.match(/\s*$/) || [''])[0];
    var core = value.slice(leading.length, value.length - trailing.length);
    if (!core) return value;
    if (v40Language === 'th') core = v40ReplacePhrase(core, 'หัวหิน · ท่องเที่ยว เพื่อเติบโต', 'หัวหิน · เดินทางเพื่อเติบโต');
    var dict = v40Language === 'en' ? v40ThaiEnglish : v40EnglishThai;
    var translated = dict[core];
    var seedRate = core.match(/^(\d+)\s*วินาที\s*[·•]\s*เมล็ดละ\s*(\d+)\s*(?:coins?|เหรียญ)$/i);
    if (typeof translated === 'undefined' && v40Language === 'en' && seedRate) translated = seedRate[1] + ' sec · ' + seedRate[2] + ' coins per seed';
    var levelNumber = core.match(/^(?:Lv\.?\s*|เลเวล\s*)(\d+)$/i);
    if (typeof translated === 'undefined' && levelNumber) translated = v40Language === 'en' ? 'Level ' + levelNumber[1] : 'เลเวล ' + levelNumber[1];
    var memoryCardLabel = core.match(/^(?:การ์ด\s*(\d+)|Card\s*(\d+))(.*)$/i);
    if (typeof translated === 'undefined' && memoryCardLabel) translated = v40Language === 'en'
      ? 'Card ' + (memoryCardLabel[1] || memoryCardLabel[2]) + memoryCardLabel[3]
      : 'การ์ด ' + (memoryCardLabel[2] || memoryCardLabel[1]) + memoryCardLabel[3];
    var gameTime = core.match(/^(\d+)\s*(?:วิ|sec(?:onds?)?)$/i);
    if (typeof translated === 'undefined' && gameTime) translated = v40Language === 'en' ? gameTime[1] + ' sec' : gameTime[1] + ' วิ';
    var gameScore = core.match(/^(\d+)\s*(?:คะแนน|points?)$/i);
    if (typeof translated === 'undefined' && gameScore) translated = v40Language === 'en' ? gameScore[1] + ' points' : gameScore[1] + ' คะแนน';
    var catchStatus = core.match(/^(\d+)\s*(?:วิ|sec)\s*[·•]\s*(\d+)\s*(?:คะแนน|points?)\s*[·•]\s*COMBO\s*[×x]\s*(\d+)$/i);
    if (typeof translated === 'undefined' && catchStatus) translated = v40Language === 'en'
      ? catchStatus[1] + ' sec · ' + catchStatus[2] + ' points · COMBO ×' + catchStatus[3]
      : catchStatus[1] + ' วิ · ' + catchStatus[2] + ' คะแนน · COMBO ×' + catchStatus[3];
    var arcadeCell = core.match(/^แปลง\s*(\d+)(?:\s*(ผึ้ง|แมลงศัตรูพืช))?$/);
    if (typeof translated === 'undefined' && arcadeCell) translated = v40Language === 'en'
      ? 'Plot ' + arcadeCell[1] + (arcadeCell[2] === 'ผึ้ง' ? ' Bee' : arcadeCell[2] === 'แมลงศัตรูพืช' ? ' Pest' : '')
      : 'แปลง ' + arcadeCell[1] + (arcadeCell[2] ? ' ' + arcadeCell[2] : '');
    var pipeControl = core.match(/^(?:หมุนท่อ|Rotate pipe)\s*(\d+)$/i);
    if (typeof translated === 'undefined' && pipeControl) translated = v40Language === 'en' ? 'Rotate pipe ' + pipeControl[1] : 'หมุนท่อ ' + pipeControl[1];
    var flowerControl = core.match(/^(?:ดอกไม้|Flower)\s*(\d+)$/i);
    if (typeof translated === 'undefined' && flowerControl) translated = v40Language === 'en' ? 'Flower ' + flowerControl[1] : 'ดอกไม้ ' + flowerControl[1];
    var scoreStat = core.match(/^(?:สถิติ\s*([\d,]+)\s*คะแนน|Best(?:\s+score)?\s*:?[\s]*([\d,]+)\s*points?)$/i);
    if (typeof translated === 'undefined' && scoreStat) translated = v40Language === 'en'
      ? 'Best score: ' + (scoreStat[1] || scoreStat[2]) + ' points'
      : 'สถิติสูงสุด ' + (scoreStat[1] || scoreStat[2]) + ' คะแนน';
    var quizStreak = core.match(/^(?:นักสำรวจความรู้\s*·\s*ต่อเนื่อง|Farm quiz\s*·\s*Streak:)\s*(\d+)$/i);
    if (typeof translated === 'undefined' && quizStreak) translated = v40Language === 'en'
      ? 'Farm quiz · Streak: ' + quizStreak[1]
      : 'แบบทดสอบฟาร์ม · ตอบถูกต่อเนื่อง ' + quizStreak[1] + ' ข้อ';
    var destinationIndex = core.match(/^DESTINATION\s+(\d+)\s*\/\s*(\d+)$/i);
    if (typeof translated === 'undefined' && destinationIndex && v40Language === 'th') translated = 'สถานที่ ' + destinationIndex[1] + ' / ' + destinationIndex[2];
    var plotLabel = core.match(/^(?:แปลง\s*(\d+)\s*(หว่านเมล็ด|ปลูกเมล็ด|ขุดดิน|วัชพืช(?:\s*\d+)?)|Plot\s*(\d+)\s*[:·]?\s*(Sow seeds|Plant seeds|Dig|Weeds(?:\s*\d+)?))$/i);
    if (typeof translated === 'undefined' && plotLabel) {
      var plotNumber = plotLabel[1] || plotLabel[3];
      var plotAction = plotLabel[2] || plotLabel[4];
      if (v40Language === 'en') {
        var englishPlotAction = { 'หว่านเมล็ด':'Sow seeds','ปลูกเมล็ด':'Plant seeds','ขุดดิน':'Dig' }[plotAction] || plotAction.replace(/^วัชพืช/i, 'Weeds');
        translated = 'Plot ' + plotNumber + ' · ' + englishPlotAction;
      } else {
        var thaiPlotAction = { 'Sow seeds':'หว่านเมล็ด','Plant seeds':'ปลูกเมล็ด','Dig':'ขุดดิน' }[plotAction] || plotAction.replace(/^Weeds/i, 'วัชพืช');
        translated = 'แปลง ' + plotNumber + ' · ' + thaiPlotAction;
      }
    }
    var dailyTask = core.match(/^(?:ดูแลสวน\s*รดน้ำ|Water the garden)\s*(\d+)\s*(?:ครั้ง|times?)$/i);
    if (typeof translated === 'undefined' && dailyTask) {
      var waterText = /^Water/i.test(core);
      var frequency = Number(dailyTask[1]);
      translated = v40Language === 'en'
        ? (waterText ? 'Water the garden ' : 'Water the garden ') + (frequency === 1 ? 'once' : frequency + ' times')
        : 'ดูแลสวน รดน้ำ ' + frequency + ' ครั้ง';
    }
    var harvestTask = core.match(/^(?:เก็บเกี่ยวผลผลิต|Harvest(?: produce)?)\s*(\d+)\s*(?:ครั้ง|times?)$/i);
    if (typeof translated === 'undefined' && harvestTask) {
      var frequency = Number(harvestTask[1]);
      translated = v40Language === 'en' ? (frequency === 1 ? 'Harvest produce once' : 'Harvest produce ' + frequency + ' times') : 'เก็บเกี่ยวผลผลิต ' + frequency + ' ครั้ง';
    }
    var friendshipGoal = core.match(/^(?:สะสมมิตรภาพ|Earn friendship)\s*(\d+)\s*(?:หัวใจ|hearts?)$/i);
    if (typeof translated === 'undefined' && friendshipGoal) {
      translated = v40Language === 'en' ? 'Earn ' + friendshipGoal[1] + ' friendship hearts' : 'สะสมมิตรภาพ ' + friendshipGoal[1] + ' หัวใจ';
    }
    var rewardText = core.match(/^กล่อง\s*(\d+)\s*(?:ใบ|chests?)$/i);
    if (typeof translated === 'undefined' && rewardText) {
      translated = v40Language === 'en' ? rewardText[1] + (rewardText[1] === '1' ? ' chest' : ' chests') : 'กล่อง ' + rewardText[1] + ' ใบ';
    }
    var claimText = core.match(/^รับ\s*(\d+)\s*เหรียญ\s*\+\s*(\d+)\s*(?:ดาว|stars?)$/i);
    if (typeof translated === 'undefined' && claimText) {
      translated = v40Language === 'en'
        ? 'Claim ' + claimText[1] + ' coins +' + claimText[2] + (claimText[2] === '1' ? ' star' : ' stars')
        : 'รับ ' + claimText[1] + ' เหรียญ +' + claimText[2] + ' ดาว';
    }
    var xpProgress = core.match(/^อีก (\d+) XP ถึงเลเวลถัดไป$/);
    if (typeof translated === 'undefined' && v40Language === 'en' && xpProgress) translated = xpProgress[1] + ' XP to the next level';
    var profileProgress = core.match(/^⭐\s*(\d+)\s*stars? • Check-ins\s*(\d+)\s*places? • (?:สติกเกอร์บนบัตร\s*(\d+)\s*ชิ้น|(\d+)\s*card stickers?)$/i);
    if (typeof translated === 'undefined' && profileProgress) {
      var stars = Number(profileProgress[1]), checkins = Number(profileProgress[2]), stickers = Number(profileProgress[3] || profileProgress[4]);
      translated = v40Language === 'en'
        ? '⭐ ' + stars + (stars === 1 ? ' star' : ' stars') + ' • ' + checkins + ' check-ins • ' + stickers + ' card stickers'
        : '⭐ ' + stars + ' ดาว • เช็กอิน ' + checkins + ' แห่ง • สติกเกอร์บนบัตร ' + stickers + ' ชิ้น';
    }
    var stampCount = core.match(/^(\d+\/\d+) ตราสมบูรณ์$/);
    if (typeof translated === 'undefined' && v40Language === 'en' && stampCount) translated = stampCount[1] + ' stamps earned';
    var journalPhotoCount = core.match(/^(\d+)\/6 รูป · เก็บในอุปกรณ์เท่านั้น$/);
    if (typeof translated === 'undefined' && v40Language === 'en' && journalPhotoCount) translated = journalPhotoCount[1] + '/6 photos · Saved on this device only';
    var heartsProgress = core.match(/^อีก\s*(\d+)\s*หัวใจเพื่อปลดล็อก\s*(.+)$/);
    if (typeof translated === 'undefined' && v40Language === 'en' && heartsProgress) {
      translated = heartsProgress[1] + ' more hearts to unlock ' + (v40ThaiEnglish[heartsProgress[2]] || heartsProgress[2]);
    }
    if (typeof translated === 'undefined') {
      var phraseText = core;
      var phrases = v40Language === 'en' ? v40EnglishPhrases : v40ThaiPhrases;
      phrases.forEach(function (phrase) {
        if (phraseText.indexOf(phrase) >= 0) phraseText = v40ReplacePhrase(phraseText, phrase, dict[phrase]);
      });
      var placeText = phraseText;
      v40PlaceNames.forEach(function (pair) {
        var from = v40Language === 'en' ? pair[0] : pair[1];
        var to = v40Language === 'en' ? pair[1] : pair[0];
        if (from && placeText.indexOf(from) >= 0) {
          var alreadyHasTarget = to && placeText.indexOf(to) >= 0;
          placeText = v40ReplacePhrase(placeText, from, alreadyHasTarget ? '' : to);
        }
      });
      placeText = placeText.replace(/\s{2,}/g, ' ').trim();
      v40PlaceNames.forEach(function (pair) {
        var shownName = v40Language === 'en' ? pair[1] : pair[0];
        if (!shownName) return;
        var duplicateName = shownName + ' ' + shownName;
        while (placeText.indexOf(duplicateName) >= 0) placeText = placeText.split(duplicateName).join(shownName);
      });
      if (placeText !== core) translated = placeText;
    }
    if (typeof translated === 'undefined') {
      var match = v40Language === 'en' ? core.match(/^(\d+)\/(\d+) แห่ง$/) : core.match(/^(\d+)\/(\d+) places$/);
      if (match) translated = v40Language === 'en' ? match[1] + '/' + match[2] + ' places' : match[1] + '/' + match[2] + ' แห่ง';
    }
    var output = typeof translated === 'undefined' ? core : translated;
    if (v40Language === 'en') {
      output = output.replace(/(\d+)\s*ราย(?=$|[^\u0E00-\u0E7F])/g, '$1 customers')
        .replace(/(\d+)\s*คน(?=$|[^\u0E00-\u0E7F])/g, '$1 people')
        .replace(/(\d+)\s*เมล็ด(?=$|[^\u0E00-\u0E7F])/g, '$1 seeds')
        .replace(/(\d+)\s*ใบ(?=$|[^\u0E00-\u0E7F])/g, function (_, n) { return n + (n === '1' ? ' chest' : ' chests'); })
        .replace(/(\d+)\s*ดาว(?=$|[^\u0E00-\u0E7F])/g, function (_, n) { return n + (n === '1' ? ' star' : ' stars'); })
        .replace(/(\d+)\s*หัวใจ(?=$|[^\u0E00-\u0E7F])/g, function (_, n) { return n + (n === '1' ? ' heart' : ' hearts'); })
        .replace(/(\d+)\s*ครั้ง(?=$|[^\u0E00-\u0E7F])/g, function (_, n) { return n + (n === '1' ? ' time' : ' times'); });
      output = output.replace(/\bchests?\s*(\d+)\s*chests?\b/gi, function (_, n) { return n + (n === '1' ? ' chest' : ' chests'); });
      output = output.replace(/\b1\s+seeds\b/gi, '1 seed');
    } else {
      output = output.replace(/\b(\d+)\s+customers?\b/gi, '$1 ราย')
        .replace(/\b(\d+)\s+people\b/gi, '$1 คน')
        .replace(/\b(\d+)\s+seeds?\b/gi, '$1 เมล็ด')
        .replace(/\b(\d+)\s+chests?\b/gi, '$1 ใบ')
        .replace(/\b(\d+)\s+stars?\b/gi, '$1 ดาว')
        .replace(/\b(\d+)\s+hearts?\b/gi, '$1 หัวใจ')
        .replace(/\b(\d+)\s+times?\b/gi, '$1 ครั้ง');
    }
    if (v40Language === 'en') output = output.replace(/\bLv\.?\s*(\d+)\b/gi, 'Level $1');
    else output = output.replace(/\b(?:Lv\.?\s*|Level\s+)(\d+)\b/gi, 'เลเวล $1');
    if (output !== core || typeof translated !== 'undefined') translated = output;
    if (typeof translated !== 'undefined') {
      if (v40Language === 'th') translated = v40ReplacePhrase(translated, 'พาสปอร์ต', 'Passport');
      return leading + translated + trailing;
    }
    if (v40Language === 'th') {
      var preserved = v40ReplacePhrase(core, 'พาสปอร์ต', 'Passport');
      if (preserved !== core) return leading + preserved + trailing;
    }
    return value;
  }

  function v40TranslateTree(root) {
    if (!root || !window.NodeFilter) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || parent.closest('script,style,textarea,input,[contenteditable="true"],.v2journal,#v40-language-toggle')) continue;
      var current = node.nodeValue;
      if (parent.closest('.v40-user-content,.user-pill,#plan-user-title,.v35-profileidentity h1') && !/^(?:Guest|ผู้เยี่ยมชม)$/.test(current.trim())) continue;
      var original = v40TextOriginal.get(node);
      var lastRendered = v40TextRendered.get(node);
      if (typeof original === 'undefined' || (typeof lastRendered !== 'undefined' && current !== lastRendered)) {
        original = current;
        v40TextOriginal.set(node, original);
      }
      var next = v40TranslateValue(original);
      v40TextRendered.set(node, next);
      if (next !== current) node.nodeValue = next;
    }
    var elements = root.nodeType === 1 ? [root].concat(Array.from(root.querySelectorAll('*'))) : Array.from(root.querySelectorAll('*'));
    elements.forEach(function (el) {
      ['placeholder','aria-label','title','alt'].forEach(function (attr) {
        if (el.id === 'v40-language-toggle') return;
        if (!el.hasAttribute(attr)) return;
        var current = el.getAttribute(attr);
        var originals = v40AttributeOriginal.get(el);
        var rendered = v40AttributeRendered.get(el);
        if (!originals) { originals = {}; v40AttributeOriginal.set(el, originals); }
        if (!rendered) { rendered = {}; v40AttributeRendered.set(el, rendered); }
        if (typeof originals[attr] === 'undefined' || (typeof rendered[attr] !== 'undefined' && current !== rendered[attr])) originals[attr] = current;
        var next = v40TranslateValue(originals[attr]);
        rendered[attr] = next;
        if (next !== current) el.setAttribute(attr, next);
      });
    });
  }

  function v40ApplyLanguage(language) {
    v40Language = language === 'en' ? 'en' : 'th';
    try { localStorage.setItem(v40LanguageKey, v40Language); } catch (_) {}
    document.documentElement.lang = v40Language;
    document.title = v40Language === 'en' ? 'Sprout Trails · Hua Hin 4.0' : 'Sprout Trails · Hua Hin 4.0';
    var toggle = document.getElementById('v40-language-toggle');
    if (toggle) {
      toggle.textContent = v40Language === 'en' ? 'ไทย' : 'EN';
      toggle.title = v40Language === 'en' ? 'Switch language to Thai' : 'เปลี่ยนภาษาเป็นอังกฤษ';
      toggle.setAttribute('aria-label', toggle.title);
    }
    v40TranslateTree(document.body);
    if (typeof window.evaluateAchievements === 'function') window.evaluateAchievements(true);
  }

  function v40AddLanguageToggle() {
    var top = document.querySelector('.top-actions');
    if (!top || document.getElementById('v40-language-toggle')) return;
    var button = document.createElement('button');
    button.id = 'v40-language-toggle';
    button.type = 'button';
    button.className = 'v40-language-toggle';
    button.addEventListener('click', function () { v40ApplyLanguage(v40Language === 'en' ? 'th' : 'en'); });
    var help = top.querySelector('.help-btn');
    top.insertBefore(button, help || top.firstChild);
    v40ApplyLanguage(v40CurrentLanguage());
  }

  function v40WatchLanguageChanges() {
    if (!window.MutationObserver || !document.body) return;
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type === 'characterData') v40TranslateTree(record.target.parentElement);
        else if (record.type === 'attributes') v40TranslateTree(record.target);
        else record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) v40TranslateTree(node);
          else if (node.nodeType === 3 && node.parentElement) v40TranslateTree(node.parentElement);
        });
      });
    });
    observer.observe(document.body, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['placeholder','aria-label','title','alt'] });
  }
  document.addEventListener('click', function (event) {
    if (!event.target || !event.target.closest || !event.target.closest('#pg-farm2 button')) return;
    requestAnimationFrame(function () { v40TranslateTree(document.getElementById('pg-farm2')); });
  }, true);
  window.v40SetLanguage = v40ApplyLanguage;

  function v40Config() {
    var raw = window.SPROUT_CLOUD_CONFIG || {};
    var url = String(raw.supabaseUrl || raw.url || '').trim().replace(/\/$/, '');
    var key = String(raw.supabaseAnonKey || raw.anonKey || '').trim();
    return /^https:\/\//i.test(url) && key ? { url: url, key: key } : null;
  }

  function v40Prefix() {
    try { return typeof userKey === 'function' ? userKey() : null; } catch (_) { return null; }
  }

  function v40IsAccountKey(key) {
    var prefix = v40Prefix();
    return !!(prefix && (key === prefix || key.indexOf(prefix + '_') === 0)) || key === 'agro_custom_places_v3';
  }

  function v40SetStatus(status, title) {
    var chip = document.getElementById('v40-cloud-chip');
    if (!chip) return;
    chip.dataset.status = status;
    chip.title = title;
    chip.setAttribute('aria-label', title);
    chip.textContent = status === 'synced' ? '☁✓' : status === 'syncing' ? '☁…' : status === 'error' ? '☁!' : status === 'offline' ? '☁' : '☁';
  }

  function v40ShowInfo() {
    var configured = !!v40Config();
    var signedIn = !!v40.user;
    var copy = configured
      ? '<div class="v40-cloud-copy"><p>' + (signedIn ? 'บัญชีออนไลน์เชื่อมต่อแล้ว ระบบจะเก็บความคืบหน้าและบันทึกไว้ในบัญชีนี้ และซิงก์เมื่อกลับมาออนไลน์' : 'ระบบพร้อมเชื่อมบัญชี ใช้อีเมลเพื่อรับลิงก์ยืนยัน แล้วข้อมูลในเครื่องจะถูกรวมกับข้อมูลออนไลน์โดยพยายามเก็บทั้งสองชุดไว้') + '</p><p>รูปใน My Journal จะถูกเก็บในพื้นที่ส่วนตัวของบัญชีเดียวกัน</p><button class="btn g full" onclick="v40OpenAccount()">ตั้งค่าบัญชี / ซิงก์</button></div>'
      : '<div class="v40-cloud-copy"><p>ตอนนี้อีเมลในโปรไฟล์ยังเป็นเพียงข้อมูลในเครื่อง จึงยังไม่ทำให้ข้อมูลตามไป iPad โดยอัตโนมัติ</p><p>ต้องตั้งค่า Supabase URL และ anon key ในไฟล์ <b>sprout-cloud-config.js</b> และสร้างตารางตามไฟล์ตั้งค่าที่ให้มาด้วย จากนั้นจึงเชื่อมอีเมลเพื่อเปิดการซิงก์ได้</p><p>ข้อมูลเดิมยังอยู่ในเครื่องจนกว่าจะเชื่อมระบบสำเร็จ</p></div>';
    if (typeof v25Dialog === 'function') v25Dialog('สถานะการซิงก์ข้อมูล', copy);
    else showToast(configured ? (signedIn ? 'บัญชีออนไลน์เชื่อมต่อแล้ว' : 'ระบบพร้อมเชื่อมบัญชี') : 'ยังไม่ได้ตั้งค่าระบบซิงก์ออนไลน์');
  }

  function v40AddCloudChip() {
    var top = document.querySelector('.top-actions');
    if (!top || document.getElementById('v40-cloud-chip')) return;
    var chip = document.createElement('button');
    chip.id = 'v40-cloud-chip';
    chip.className = 'v40-cloud-chip';
    chip.type = 'button';
    chip.textContent = '☁';
    chip.title = 'สถานะการซิงก์ข้อมูล';
    chip.setAttribute('aria-label', chip.title);
    chip.addEventListener('click', v40ShowInfo);
    top.insertBefore(chip, top.firstChild);
    v40SetStatus(v40Config() ? 'ready' : 'local', v40Config() ? 'ยังไม่ได้เชื่อมบัญชีออนไลน์' : 'ข้อมูลยังบันทึกอยู่ในอุปกรณ์นี้');
  }

  function v40SetAccountNote() {
    var modal = document.querySelector('#modal-auth .modal');
    if (!modal) return;
    var note = document.getElementById('v40-auth-note');
    if (!note) {
      note = document.createElement('p');
      note.id = 'v40-auth-note';
      note.className = 'v40-auth-note';
      var title = modal.querySelector('h3');
      if (title && title.parentNode) title.parentNode.insertBefore(note, title.nextSibling);
      else modal.insertBefore(note, modal.firstChild);
    }
    note.textContent = v40Config()
      ? 'เมื่อกดบันทึก เราจะส่งลิงก์ยืนยันไปที่อีเมล เพื่อเชื่อมข้อมูลข้ามอุปกรณ์ ข้อมูลเดิมในเครื่องจะถูกรวมกับข้อมูลออนไลน์'
      : 'ตอนนี้โปรไฟล์และข้อมูลเกมยังบันทึกอยู่ในอุปกรณ์นี้ อีเมลอย่างเดียวไม่ทำให้ข้อมูลซิงก์ไปเครื่องอื่น';
    var userButton = modal.querySelector('[onclick="setAccount(\'user\')"]');
    if (userButton) userButton.textContent = v40Config() ? 'เชื่อมบัญชีและบันทึก' : 'บันทึกโปรไฟล์ในเครื่อง';
  }

  function v40RemoveMusicControls() {
    try { localStorage.setItem('agro_v30_music', 'false'); } catch (_) {}
    try { if (typeof v30Audio !== 'undefined' && v30Audio) { v30Audio.pause(); v30Audio.currentTime = 0; v30Audio = null; } } catch (_) {}
    try { if (typeof v30MusicStart === 'function') v30MusicStart = function () {}; } catch (_) {}
    try { if (typeof v30ToggleMusic === 'function') v30ToggleMusic = function () { showToast('นำระบบเพลงออกจากแอปแล้ว'); }; } catch (_) {}
    try { if (typeof v30SetVolume === 'function') v30SetVolume = function () {}; } catch (_) {}
    try { if (typeof v30MusicSettings === 'function') v30MusicSettings = function () {}; } catch (_) {}
    try { if (typeof v30MusicUI === 'function') v30MusicUI = function () {}; } catch (_) {}
    try { if (typeof v31MusicUI === 'function') v31MusicUI = function () {}; } catch (_) {}
    try { if (typeof v31TrackSelect === 'function') v31TrackSelect = function () {}; } catch (_) {}
    try { if (typeof v32OwnMusic === 'function') v32OwnMusic = function () { showToast('ระบบเพลงถูกนำออกจากแอปแล้ว'); }; } catch (_) {}
    try { if (typeof v27VoiceSettings === 'function') v27VoiceSettings = function () {}; } catch (_) {}
    // Preserve the farm's seasonal ambience and the short mini-game music loop.
    document.querySelectorAll('.v30-music,#v30-music-toggle,[onclick*="v30ToggleMusic"],[onclick*="v30MusicSettings"],[onclick*="v27VoiceSettings"]').forEach(function (el) { el.remove(); });
    document.querySelectorAll('button').forEach(function (el) {
      var text = (el.textContent || '').trim();
      if (/เสียงและดนตรี|เลือกเพลง|เปิดเพลง|ปิดเพลง|เปิดดนตรี|ปิดดนตรี/.test(text)) el.remove();
    });
    document.querySelectorAll('.v30-music-settings,.v32-musicextra,.v31-playlist').forEach(function (el) { el.remove(); });
    document.querySelectorAll('input[accept*="audio"]').forEach(function (input) { var label = input.closest('label'); if (label) label.remove(); else input.remove(); });
    document.querySelectorAll('a[href*="incompetech.com/music"]').forEach(function (link) { link.remove(); });
  }

  function v40MakePrimaryNav() {
    var nav = document.querySelector('nav.bnav');
    if (!nav) return;
    var farm = document.getElementById('nav-ach');
    var dot = farm && farm.querySelector('.nav-dot');
    if (farm) {
      farm.innerHTML = '';
      if (dot) farm.appendChild(dot);
      var icon = document.createElement('span'); icon.className = 'ni'; icon.textContent = '🌻'; farm.appendChild(icon);
      farm.appendChild(document.createTextNode('ฟาร์ม'));
    }
    var journey = document.getElementById('nav-journey');
    if (!journey) {
      journey = document.createElement('button');
      journey.id = 'nav-journey';
      journey.type = 'button';
      journey.innerHTML = '<span class="ni">📖</span>การเดินทางของฉัน';
      journey.addEventListener('click', function () { go('journey'); });
      nav.appendChild(journey);
    }
    journey.classList.add('v40-primary');
    ['nav-home','nav-rand','nav-journey','nav-ach','nav-plan'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.classList.add('v40-primary');
      nav.appendChild(el);
    });
  }

  function v40EnsureJourneyTabs(tab) {
    var page = document.getElementById('pg-' + tab);
    if (!page) return;
    var tabs = page.querySelector(':scope > .v40-journey-tabs');
    if (!tabs) {
      tabs = document.createElement('div');
      tabs.className = 'v40-journey-tabs';
      tabs.setAttribute('role', 'tablist');
      tabs.setAttribute('aria-label', 'การเดินทางของฉัน');
      tabs.innerHTML = '<button type="button" data-v40-tab="passport2" role="tab" aria-label="Passport">🛂 Passport</button><button type="button" data-v40-tab="journal2" role="tab" aria-label="My Journal">📔 My Journal</button>';
      tabs.addEventListener('click', function (event) {
        var button = event.target.closest('[data-v40-tab]');
        if (button) {
          go(button.dataset.v40Tab);
          v40EnsureJourneyTabs('passport2');
          v40EnsureJourneyTabs('journal2');
        }
      });
      page.insertBefore(tabs, page.firstChild);
    }
    tabs.querySelectorAll('[data-v40-tab]').forEach(function (button) {
      var active = button.dataset.v40Tab === tab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
  }

  function v40EnsureExploreLinks() {
    var page = document.getElementById('pg-adventure');
    if (!page || document.getElementById('v40-explore-links')) return;
    var links = document.createElement('div');
    links.id = 'v40-explore-links';
    links.className = 'v40-explore-links';
    links.innerHTML = '<button type="button" onclick="go(\'map\')">📍 เปิดแผนที่และ GPS</button><button type="button" onclick="go(\'rand\')">🎲 สุ่มเลือกสถานที่</button>';
    var content = document.getElementById('v2-adventure-content');
    page.insertBefore(links, content || page.firstChild);
  }

  function v40UpdateMissionCount() {
    var count = document.getElementById('v40-mission-count');
    var root = document.getElementById('v2-quest-content');
    if (!count || !root) return;
    var buttons = Array.prototype.slice.call(root.querySelectorAll('button[onclick*="v2Claim("]'));
    var done = buttons.filter(function (button) { return button.textContent.indexOf('รับแล้ว') >= 0 || (!button.disabled && button.textContent.indexOf('รับรางวัล') >= 0); }).length;
    count.textContent = done + '/' + buttons.length + ' สำเร็จ';
  }

  function v40EnsureFarmMissions(render) {
    var page = document.getElementById('pg-farm2');
    var farmContent = document.getElementById('v2-farm-content');
    if (!page) return;
    var root = document.getElementById('v2-quest-content');
    if (render && typeof v2Quest === 'function') {
      try { v2Quest(); } catch (_) {}
      root = document.getElementById('v2-quest-content');
    }
    var host = document.getElementById('v40-farm-missions');
    if (!host) {
      host = document.createElement('section');
      host.id = 'v40-farm-missions';
      host.className = 'v40-farm-missions';
      host.innerHTML = '<div class="v40-farm-missions-head"><h2>ภารกิจประจำวัน</h2><span id="v40-mission-count" class="v40-mission-count">0/0 สำเร็จ</span></div>';
      if (farmContent && farmContent.parentNode) farmContent.parentNode.insertBefore(host, farmContent.nextSibling);
      else page.appendChild(host);
    }
    if (root && root.parentNode !== host) host.appendChild(root);
    var secret = document.getElementById('v33-star-quests');
    if (secret && secret.parentNode !== host) host.appendChild(secret);
    v40UpdateMissionCount();
  }

  function v40SyncNav(tab) {
    var id = 'nav-home';
    if (['adventure','map','rand','trip2'].indexOf(tab) >= 0) id = 'nav-rand';
    else if (['passport2','journal2','journey'].indexOf(tab) >= 0) id = 'nav-journey';
    else if (['farm2','quest2','games2'].indexOf(tab) >= 0) id = 'nav-ach';
    else if (tab === 'plan' || tab === 'ach') id = 'nav-plan';
    document.querySelectorAll('nav.bnav .v40-primary').forEach(function (button) { button.classList.toggle('on', button.id === id); });
  }

  var v40OriginalGo = typeof go === 'function' ? go : null;
  if (v40OriginalGo) {
    go = function (requestedTab) {
      var tab = requestedTab;
      var scrollToMissions = tab === 'quest2';
      if (tab === 'journey') tab = 'passport2';
      if (tab === 'quest2') tab = 'farm2';
      var result = v40OriginalGo(tab);
      v40SyncNav(requestedTab);
      if (tab === 'farm2') { v40EnsureFarmMissions(true); v40RemoveMusicControls(); }
      if (['passport2','journal2'].indexOf(tab) >= 0) {
        v40EnsureJourneyTabs('passport2');
        v40EnsureJourneyTabs('journal2');
      }
      if (tab === 'adventure') v40EnsureExploreLinks();
      var activePage = document.getElementById('pg-' + tab);
      if (activePage) v40TranslateTree(activePage);
      if (scrollToMissions) setTimeout(function () { document.getElementById('v40-farm-missions')?.scrollIntoView({ behavior:'smooth', block:'start' }); }, 80);
      return result;
    };
  }

  function v40Parse(value) {
    if (value === null || typeof value === 'undefined') return undefined;
    try { return JSON.parse(value); } catch (_) { return value; }
  }

  function v40ItemKey(value) {
    if (value && typeof value === 'object') return value.id || value.uid || value.key || JSON.stringify(value);
    return typeof value + ':' + String(value);
  }

  function v40MergeValue(remote, local, preferLocal) {
    if (typeof remote === 'undefined') return local;
    if (typeof local === 'undefined') return remote;
    if (Array.isArray(remote) && Array.isArray(local)) {
      var out = [], positions = new Map();
      remote.concat(local).forEach(function (item, index) {
        var key = v40ItemKey(item);
        if (!positions.has(key)) { positions.set(key, out.length); out.push(item); }
        else {
          var at = positions.get(key);
          out[at] = v40MergeValue(out[at], item, preferLocal);
        }
      });
      return out;
    }
    if (remote && local && typeof remote === 'object' && typeof local === 'object' && !Array.isArray(remote) && !Array.isArray(local)) {
      var merged = {}, keys = new Set(Object.keys(remote).concat(Object.keys(local)));
      keys.forEach(function (key) { merged[key] = v40MergeValue(remote[key], local[key], preferLocal); });
      return merged;
    }
    if (typeof remote === 'number' && typeof local === 'number') return Math.max(remote, local);
    if (typeof remote === 'boolean' && typeof local === 'boolean') return remote || local;
    return preferLocal ? local : remote;
  }

  function v40LocalPayload() {
    var prefix = v40Prefix();
    var entries = {};
    if (prefix && state.user && state.user.mode === 'user') {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key === prefix || key.indexOf(prefix + '_') === 0) entries[key.slice(prefix.length)] = v40Parse(localStorage.getItem(key));
      }
    }
    var custom = v40Parse(localStorage.getItem('agro_custom_places_v3'));
    return { schemaVersion:1, displayName: state.user && state.user.mode === 'user' ? state.user.name : '', entries:entries, customPlaces:Array.isArray(custom) ? custom : [] };
  }

  function v40MergePayload(remote, local, preferLocal) {
    remote = remote && typeof remote === 'object' ? remote : { entries:{}, customPlaces:[] };
    local = local && typeof local === 'object' ? local : { entries:{}, customPlaces:[] };
    var entries = {}, a = remote.entries || {}, b = local.entries || {};
    new Set(Object.keys(a).concat(Object.keys(b))).forEach(function (suffix) { entries[suffix] = v40MergeValue(a[suffix], b[suffix], preferLocal); });
    return {
      schemaVersion:1,
      displayName: (preferLocal && local.displayName) || remote.displayName || local.displayName || '',
      entries:entries,
      customPlaces:v40MergeValue(remote.customPlaces || [], local.customPlaces || [], preferLocal)
    };
  }

  function v40ApplyPayload(payload) {
    if (!payload || typeof payload !== 'object') return;
    var prefix = v40Prefix();
    if (!prefix) return;
    v40.applying = true;
    try {
      Object.keys(payload.entries || {}).forEach(function (suffix) {
        var value = payload.entries[suffix];
        localStorage.setItem(prefix + suffix, typeof value === 'string' ? value : JSON.stringify(value));
      });
      if (Array.isArray(payload.customPlaces)) localStorage.setItem('agro_custom_places_v3', JSON.stringify(payload.customPlaces));
      if (state.user && state.user.mode === 'user' && (!state.user.name || state.user.name === 'Guest') && payload.displayName) {
        state.user.name = payload.displayName;
        state.user.email = (v40.user && v40.user.email) || state.user.email || '';
        localStorage.setItem('agro_user_v3', JSON.stringify(state.user));
      }
    } finally { v40.applying = false; }
    try { if (typeof updateUserUI === 'function') updateUserUI(); } catch (_) {}
  }

  function v40StorageValue(value) { return typeof value === 'string' ? value : JSON.stringify(value); }

  function v40MigrateLocalKeys(fromPrefix, toPrefix) {
    if (!fromPrefix || !toPrefix || fromPrefix === toPrefix) return;
    var moving = [];
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (key === fromPrefix || key.indexOf(fromPrefix + '_') === 0) moving.push([key.slice(fromPrefix.length), localStorage.getItem(key)]);
    }
    v40.applying = true;
    try {
      moving.forEach(function (pair) {
        var target = toPrefix + pair[0];
        var oldValue = v40Parse(pair[1]), newValue = v40Parse(localStorage.getItem(target));
        var merged = v40MergeValue(newValue, oldValue, true);
        localStorage.setItem(target, v40StorageValue(merged));
      });
    } finally { v40.applying = false; }
    v40CopyPhotoKeys(fromPrefix, toPrefix).catch(function () {});
  }

  function v40OpenPhotoDb() {
    return new Promise(function (resolve, reject) {
      var request;
      try { request = indexedDB.open('agro-escape-photo-album', 1); } catch (error) { reject(error); return; }
      request.onupgradeneeded = function () { if (!request.result.objectStoreNames.contains('photos')) request.result.createObjectStore('photos'); };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
    });
  }

  async function v40CopyPhotoKeys(fromPrefix, toPrefix) {
    try {
      var db = await v40OpenPhotoDb();
      try {
        var tx = db.transaction('photos', 'readonly'), store = tx.objectStore('photos');
        var keys = await new Promise(function (resolve, reject) { var r = store.getAllKeys(); r.onsuccess = function () { resolve(r.result || []); }; r.onerror = function () { reject(r.error); }; });
        for (var key of keys) {
          var textKey = String(key);
          var oldPhotoPrefix = fromPrefix + '_world_v2|';
          if (textKey.indexOf(oldPhotoPrefix) !== 0) continue;
          var value = await new Promise(function (resolve, reject) { var r = store.get(key); r.onsuccess = function () { resolve(r.result); }; r.onerror = function () { reject(r.error); }; });
          await new Promise(function (resolve, reject) {
            var write = db.transaction('photos', 'readwrite');
            write.objectStore('photos').put(value, toPrefix + '_world_v2|' + textKey.slice(oldPhotoPrefix.length));
            write.oncomplete = resolve; write.onerror = function () { reject(write.error); };
          });
        }
      } finally { db.close(); }
    } catch (_) {}
    try {
      var backupPrefix = 'agro_291_photo:' + fromPrefix + '_world_v2|';
      var backups = [];
      for (var j = 0; j < localStorage.length; j++) {
        var backupKey = localStorage.key(j);
        if (backupKey.indexOf(backupPrefix) === 0) backups.push([backupKey, localStorage.getItem(backupKey)]);
      }
      backups.forEach(function (pair) { localStorage.setItem('agro_291_photo:' + toPrefix + '_world_v2|' + pair[0].slice(backupPrefix.length), pair[1]); });
    } catch (_) {}
  }

  function v40LocalPhotoToBlob(value) {
    if (value instanceof Blob) return value;
    if (typeof value === 'string' && value.indexOf('data:') === 0) {
      var parts = value.split(','), head = parts[0], raw = atob(parts[1] || ''), bytes = new Uint8Array(raw.length);
      for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      return new Blob([bytes], { type: (head.match(/data:([^;]+)/) || [,'image/jpeg'])[1] });
    }
    return null;
  }

  async function v40ReadLocalPhotos(prefix) {
    var out = {};
    try {
      var db = await v40OpenPhotoDb();
      try {
        var tx = db.transaction('photos', 'readonly'), store = tx.objectStore('photos');
        var result = await new Promise(function (resolve, reject) {
          var keysReq = store.getAllKeys(), valuesReq = store.getAll();
          var keys, values, pending = 2;
          function done() { if (--pending === 0) resolve({ keys:keys || [], values:values || [] }); }
          keysReq.onsuccess = function () { keys = keysReq.result; done(); }; valuesReq.onsuccess = function () { values = valuesReq.result; done(); };
          keysReq.onerror = valuesReq.onerror = function () { reject(keysReq.error || valuesReq.error); };
        });
        var wanted = prefix + '_world_v2|';
        result.keys.forEach(function (key, i) {
          var keyText = String(key);
          if (keyText.indexOf(wanted) !== 0) return;
          var noteId = keyText.slice(wanted.length), raw = result.values[i];
          var blobs = Array.isArray(raw) ? raw : raw ? [raw] : [];
          out[noteId] = blobs.map(v40LocalPhotoToBlob).filter(Boolean);
        });
      } finally { db.close(); }
    } catch (_) {}
    try {
      var backupPrefix = 'agro_291_photo:' + prefix + '_world_v2|';
      for (var j = 0; j < localStorage.length; j++) {
        var key = localStorage.key(j);
        if (key.indexOf(backupPrefix) !== 0) continue;
        var id = key.slice(backupPrefix.length);
        if (out[id] && out[id].length) continue;
        var rows = JSON.parse(localStorage.getItem(key) || '[]');
        out[id] = rows.map(v40LocalPhotoToBlob).filter(Boolean);
      }
    } catch (_) {}
    Object.keys(out).forEach(function (key) { if (!out[key].length) delete out[key]; });
    return out;
  }

  function v40PhotoPath(userId, noteId, index) { return userId + '/' + encodeURIComponent(noteId) + '/' + index + '.jpg'; }

  async function v40SaveLocalPhotos(client, userId, prefix, refs) {
    var local = await v40ReadLocalPhotos(prefix);
    var bucket = client.storage.from(v40Bucket);
    for (var noteId of Object.keys(local)) {
      var photos = local[noteId];
      if (!photos.length) continue;
      if (!v40.uploadedPhotoIds.has(noteId)) {
        for (var i = 0; i < photos.length; i++) {
          var upload = await bucket.upload(v40PhotoPath(userId, noteId, i), photos[i], { upsert:true, contentType:photos[i].type || 'image/jpeg' });
          if (upload.error) throw upload.error;
        }
        v40.uploadedPhotoIds.add(noteId);
      }
      refs[noteId] = Math.max(Number(refs[noteId]) || 0, photos.length);
    }
    return { refs:refs, localIds:new Set(Object.keys(local)) };
  }

  async function v40RestoreRemotePhotos(client, userId, prefix, refs, localIds) {
    var bucket = client.storage.from(v40Bucket);
    for (var noteId of Object.keys(refs || {})) {
      if (localIds.has(noteId)) continue;
      var count = Math.max(0, Math.min(12, Number(refs[noteId]) || 0));
      var blobs = [];
      for (var i = 0; i < count; i++) {
        var download = await bucket.download(v40PhotoPath(userId, noteId, i));
        if (download.error) break;
        blobs.push(download.data);
      }
      if (blobs.length && typeof v22Store === 'function') {
        await v22Store(v2Key() + '|' + noteId, 'put', blobs);
        localIds.add(noteId);
      }
    }
  }

  function v40LocalPhotoIdsFromPayload(payload) {
    var ids = new Set(), entries = payload && payload.entries || {};
    Object.keys(entries).forEach(function (suffix) {
      if (suffix.indexOf('_world_v2') < 0) return;
      var value = entries[suffix];
      if (typeof value === 'string') value = v40Parse(value);
      if (value && Array.isArray(value.notes)) value.notes.forEach(function (note) { if (note && note.id) ids.add(String(note.id)); });
    });
    return ids;
  }

  async function v40SyncNow() {
    if (v40.busy || !navigator.onLine || !v40Config()) return false;
    var prefix = v40Prefix();
    if (!prefix || !state.user || state.user.mode !== 'user') return false;
    v40.busy = true;
    v40SetStatus('syncing', 'กำลังซิงก์ข้อมูลและรูป My Journal');
    try {
      var client = await v40GetClient();
      var sessionResult = await client.auth.getSession();
      var session = sessionResult.data && sessionResult.data.session;
      if (!session || !session.user) { v40.user = null; v40SetStatus('ready', 'ยังไม่ได้เชื่อมบัญชีออนไลน์'); return false; }
      v40.user = session.user;
      var userId = session.user.id;
      var remoteResult = await client.from(v40Table).select('payload,photo_refs,updated_at').eq('user_id', userId).maybeSingle();
      if (remoteResult.error) throw remoteResult.error;
      var remote = remoteResult.data || null;
      var local = v40LocalPayload();
      var remoteTime = remote && remote.updated_at ? new Date(remote.updated_at).getTime() : 0;
      var localTime = Number(localStorage.getItem(v40DirtyKey)) || v40.localDirtyAt || 0;
      var merged = v40MergePayload(remote && remote.payload, local, !remote || localTime > remoteTime);
      var refs = Object.assign({}, remote && remote.photo_refs || {});
      var photoWarning = false;
      var photoResult = { refs:refs, localIds:new Set() };
      try { photoResult = await v40SaveLocalPhotos(client, userId, prefix, refs); }
      catch (photoError) { photoWarning = true; console.warn('Journal photo upload will retry', photoError); }
      v40ApplyPayload(merged);
      try { await v40RestoreRemotePhotos(client, userId, prefix, refs, photoResult.localIds); }
      catch (photoError) { photoWarning = true; console.warn('Journal photo download will retry', photoError); }
      var saved = await client.from(v40Table).upsert({ user_id:userId, display_name:merged.displayName || '', payload:merged, photo_refs:refs, updated_at:new Date().toISOString() }, { onConflict:'user_id' });
      if (saved.error) throw saved.error;
      v40.localDirtyAt = 0;
      try { localStorage.removeItem(v40DirtyKey); localStorage.setItem(v40PrefixKey, prefix); } catch (_) {}
      v40SetStatus(photoWarning ? 'error' : 'synced', photoWarning ? 'ความคืบหน้าซิงก์แล้ว แต่รูป My Journal บางภาพยังรอซิงก์' : 'ข้อมูลซิงก์ล่าสุดแล้ว · จะซิงก์ซ้ำเมื่อมีการเปลี่ยนแปลง');
      v40RefreshScreens();
      return true;
    } catch (error) {
      console.warn('Sprout Trails cloud sync failed', error);
      v40SetStatus('error', 'ซิงก์ไม่สำเร็จ · ตรวจการตั้งค่าระบบออนไลน์และลองใหม่');
      return false;
    } finally { v40.busy = false; }
  }

  function v40QueueSync() {
    if (!v40.user || v40.queued) return;
    v40.queued = true;
    setTimeout(function () { v40.queued = false; v40SyncNow(); }, 1800);
  }

  async function v40GetClient() {
    if (v40.client) return v40.client;
    var config = v40Config();
    if (!config) throw new Error('Missing cloud configuration');
    if (!window.supabase || !window.supabase.createClient) {
      if (!v40.loadedClient) {
        v40.loadedClient = new Promise(function (resolve, reject) {
          var script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
          script.async = true;
          script.onload = function () { window.supabase && window.supabase.createClient ? resolve() : reject(new Error('Supabase library unavailable')); };
          script.onerror = function () { reject(new Error('Could not load cloud library')); };
          document.head.appendChild(script);
        });
      }
      await v40.loadedClient;
    }
    v40.client = window.supabase.createClient(config.url, config.key, { auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } });
    v40.client.auth.onAuthStateChange(function (_event, session) {
      v40.user = session && session.user || null;
      if (v40.user) setTimeout(v40SyncNow, 0);
      else v40SetStatus('ready', 'ยังไม่ได้เชื่อมบัญชีออนไลน์');
    });
    return v40.client;
  }

  async function v40ConnectEmail(email) {
    if (!v40Config()) {
      v40SetStatus('local', 'อีเมลถูกบันทึกในโปรไฟล์ แต่ยังไม่มีระบบซิงก์ออนไลน์');
      showToast('บันทึกโปรไฟล์ในเครื่องแล้ว · ต้องตั้งค่าระบบซิงก์ออนไลน์ก่อน');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('ตรวจสอบรูปแบบอีเมลก่อนเชื่อมบัญชี');
      return;
    }
    try {
      var client = await v40GetClient();
      var current = await client.auth.getSession();
      var session = current.data && current.data.session;
      if (session && session.user && String(session.user.email || '').toLowerCase() === email.toLowerCase()) {
        v40.user = session.user;
        await v40SyncNow();
        showToast('บัญชีนี้เชื่อมอยู่แล้ว · ซิงก์ข้อมูลเรียบร้อย');
        return;
      }
      if (session && session.user) await client.auth.signOut();
      var result = await client.auth.signInWithOtp({ email:email, options:{ emailRedirectTo:location.href.split('#')[0] } });
      if (result.error) throw result.error;
      v40SetStatus('ready', 'รอการยืนยันอีเมลเพื่อเริ่มซิงก์');
      showToast('ส่งลิงก์ยืนยันไปที่ ' + email + ' แล้ว · เปิดลิงก์จากอุปกรณ์นี้เพื่อเริ่มซิงก์');
    } catch (error) {
      console.warn('Could not send sign-in email', error);
      v40SetStatus('error', 'ส่งลิงก์ยืนยันไม่สำเร็จ · ตรวจ URL และ anon key');
      showToast('เชื่อมบัญชีไม่สำเร็จ · ตรวจการตั้งค่าออนไลน์แล้วลองอีกครั้ง');
    }
  }

  var v40OriginalSetAccount = typeof setAccount === 'function' ? setAccount : null;
  if (v40OriginalSetAccount) {
    setAccount = function (mode) {
      if (mode !== 'user') {
        var resultGuest = v40OriginalSetAccount(mode);
        v40SetAccountNote();
        return resultGuest;
      }
      var email = (document.getElementById('auth-email')?.value || '').trim().toLowerCase();
      var oldPrefix = v40Prefix();
      var oldUser = state.user ? { mode:state.user.mode, email:state.user.email || '' } : { mode:'guest', email:'' };
      var result = v40OriginalSetAccount(mode);
      var newPrefix = v40Prefix();
      if (oldUser.mode !== 'user' || !oldUser.email || oldUser.email.toLowerCase() === email) v40MigrateLocalKeys(oldPrefix, newPrefix);
      v40SetAccountNote();
      if (email) v40ConnectEmail(email);
      else showToast(v40Config() ? 'ใส่อีเมลเพื่อซิงก์ข้อมูลข้ามอุปกรณ์' : 'โปรไฟล์บันทึกในเครื่องแล้ว');
      return result;
    };
  }

  function v40RefreshScreens() {
    try { if (typeof v2Home === 'function') v2Home(); } catch (_) {}
    try { if (typeof v2RenderFarm === 'function') v2RenderFarm(); } catch (_) {}
    try { if (typeof v2Quest === 'function') v2Quest(); } catch (_) {}
    try { v40EnsureFarmMissions(false); } catch (_) {}
    try { if (typeof v2Passport === 'function') v2Passport(); } catch (_) {}
    try { if (typeof v2Journal === 'function') v2Journal(); } catch (_) {}
    try { if (typeof v35Profile === 'function') v35Profile(); } catch (_) {}
    try { if (typeof v40UpdateMissionCount === 'function') v40UpdateMissionCount(); } catch (_) {}
  }

  function v40WatchLocalChanges() {
    var originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      var result = originalSetItem.call(this, key, value);
      if (this === localStorage && !v40.applying && v40IsAccountKey(String(key))) {
        v40.localDirtyAt = Date.now();
        try { originalSetItem.call(localStorage, v40DirtyKey, String(v40.localDirtyAt)); } catch (_) {}
        if (v40.user) v40QueueSync();
      }
      return result;
    };
  }

  function v40OpenAccount() {
    if (typeof openAuth === 'function') openAuth();
    else if (typeof openModal === 'function') openModal('modal-auth');
    v40SetAccountNote();
  }
  window.v40OpenAccount = v40OpenAccount;

  function v40Init() {
    v40WatchLocalChanges();
    v40MakePrimaryNav();
    v40RemoveMusicControls();
    v40AddCloudChip();
    v40AddLanguageToggle();
    v40WatchLanguageChanges();
    v40SetAccountNote();
    v40EnsureExploreLinks();
    v40EnsureJourneyTabs('passport2');
    v40EnsureJourneyTabs('journal2');
    try { if (typeof v2Quest === 'function') v2Quest(); } catch (_) {}
    v40EnsureFarmMissions(false);
    document.title = 'Sprout Trails · Hua Hin 4.0';
    document.querySelectorAll('.version-badge').forEach(function (badge) { badge.textContent = 'VERSION 4.0'; });
    var wordmark = document.querySelector('.v34-wordmark small');
    if (wordmark) wordmark.textContent = 'HUA HIN · 4.0';
    if (v40Config()) {
      v40GetClient().then(async function (client) {
        var result = await client.auth.getSession();
        var session = result.data && result.data.session;
        if (session && session.user) { v40.user = session.user; v40SyncNow(); }
        else v40SetStatus('ready', 'ระบบพร้อมเชื่อมบัญชีออนไลน์');
      }).catch(function () { v40SetStatus('error', 'ตรวจสอบการตั้งค่า Supabase ใน sprout-cloud-config.js'); });
      setInterval(function () { if (v40.user && !document.hidden) v40SyncNow(); }, 45000);
      window.addEventListener('online', function () { if (v40.user) v40SyncNow(); });
      document.addEventListener('visibilitychange', function () { if (!document.hidden && v40.user) v40SyncNow(); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', v40Init, { once:true });
  else v40Init();
})();

insert into site_contents(headline,subtitle,cta,hero_image,announcement,description,about,benefits,footer) values
('Perlengkapan Terbaik untuk Kreativitas Tanpa Batas.','Temukan berbagai perlengkapan fotografi, videografi, dan produksi konten untuk mendukung setiap karya Anda.','Jelajahi Produk','/images/hero.webp','Gratis ongkir dengan layanan Ambil di Toko','Perlengkapan fotografi, videografi, dan audio pilihan untuk kreator Indonesia.','CREAVOX membantu fotografer, pembuat film, dan kreator pemula menemukan peralatan untuk karya berikutnya. Katalog dan transaksi ini merupakan simulasi akademik.','Produk pilihan|Pembayaran aman|Pengiriman fleksibel','Proyek akademik • Harga dan transaksi hanya simulasi.');
insert into store_settings(name,logo,tagline,email,phone,whatsapp,address,instagram,tiktok) values ('CREAVOX','/logo.svg','Gear Up. Create More.','halo@creavox.example','021 555 0100','','Jakarta, Indonesia','','');
insert into shipping_methods(name,cost) values ('JNE REG',15000),('J&T Regular',14000),('SiCepat REG',13000),('Ambil di Toko',0);
insert into banners(title,subtitle,button,href,image,position) values ('Suara jernih di setiap rekaman','Jelajahi pilihan mikrofon untuk studio dan lapangan.','Lihat Audio','/products?category=mikrofon-dan-audio','/images/9.webp',1);
insert into promotions(name,percent,starts_at,ends_at) values ('Pilihan Kreator',10,now()-interval '1 day',now()+interval '1 year');
insert into categories(name,slug,description,image,position) values ('Kamera','kamera','Kamera untuk produksi kreatif','/images/4.webp',1);
insert into categories(name,slug,description,image,position) values ('Lensa','lensa','Lensa untuk produksi kreatif','/images/5.webp',2);
insert into categories(name,slug,description,image,position) values ('Mikrofon dan Audio','mikrofon-dan-audio','Mikrofon dan Audio untuk produksi kreatif','/images/11.webp',3);
insert into categories(name,slug,description,image,position) values ('Lighting','lighting','Lighting untuk produksi kreatif','/images/13.webp',4);
insert into categories(name,slug,description,image,position) values ('Tripod dan Monopod','tripod-dan-monopod','Tripod dan Monopod untuk produksi kreatif','/images/17.webp',5);
insert into categories(name,slug,description,image,position) values ('Gimbal dan Stabilizer','gimbal-dan-stabilizer','Gimbal dan Stabilizer untuk produksi kreatif','/images/21.webp',6);
insert into categories(name,slug,description,image,position) values ('Aksesori Kreator','aksesori-kreator','Aksesori Kreator untuk produksi kreatif','/images/25.webp',7);
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1001','Sony ZV-E10 Kit 16–50mm','sony-zv-e10-kit-16-50mm',9990000,null,343,'APS-C 24,2 MP • Video 4K','Rekam vlog dengan fokus otomatis pada mata dan layar lipat.',9,true,id,now()-interval '0 minutes' from categories where position=1;
insert into product_images(product_id,url,position) select id,'/images/1.webp',0 from products where sku='CV-1001';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1002','Canon EOS R50 Kit','canon-eos-r50-kit',11999000,null,375,'APS-C 24,2 MP • RF-S','Bodi putih ringan dengan jendela bidik untuk perjalanan.',22,false,id,now()-interval '39 minutes' from categories where position=1;
insert into product_images(product_id,url,position) select id,'/images/2.webp',0 from products where sku='CV-1002';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1003','Fujifilm X-T30 II','fujifilm-x-t30-ii',15499000,null,378,'26,1 MP • X Mount','Kontrol manual dan simulasi film untuk fotografi jalanan.',8,false,id,now()-interval '38 minutes' from categories where position=1;
insert into product_images(product_id,url,position) select id,'/images/3.webp',0 from products where sku='CV-1003';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1004','Sony Alpha 7 IV','sony-alpha-7-iv',36499000,null,658,'Full frame 33 MP • 4K 60p','Tangkap detail dalam kondisi minim cahaya dengan sensor full frame.',21,false,id,now()-interval '37 minutes' from categories where position=1;
insert into product_images(product_id,url,position) select id,'/images/4.webp',0 from products where sku='CV-1004';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1005','Sigma 24–70mm F2.8 DG DN Art','sigma-24-70mm-f2-8-dg-dn-art',16499000,14849100,835,'Sony E • F2.8','Zoom serbaguna untuk liputan acara dan potret.',7,true,id,now()-interval '4 minutes' from categories where position=2;
insert into product_images(product_id,url,position) select id,'/images/5.webp',0 from products where sku='CV-1005';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1006','Canon RF 70–200mm F2.8 L','canon-rf-70-200mm-f2-8-l',39999000,null,1070,'RF • Stabilisasi optik','Dekatkan aksi di panggung dan lapangan.',20,false,id,now()-interval '35 minutes' from categories where position=2;
insert into product_images(product_id,url,position) select id,'/images/6.webp',0 from products where sku='CV-1006';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1007','Sony FE 50mm F1.8','sony-fe-50mm-f1-8',3299000,null,186,'E Mount • 49 mm','Bukaan lebar untuk potret dengan latar lembut.',6,false,id,now()-interval '34 minutes' from categories where position=2;
insert into product_images(product_id,url,position) select id,'/images/7.webp',0 from products where sku='CV-1007';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1008','Canon RF 24–105mm F4 L','canon-rf-24-105mm-f4-l',18999000,null,700,'RF • F4 konstan','Rentang lebar hingga telefoto untuk bepergian.',19,false,id,now()-interval '33 minutes' from categories where position=2;
insert into product_images(product_id,url,position) select id,'/images/8.webp',0 from products where sku='CV-1008';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1009','DJI Mic 2','dji-mic-2',5499000,null,300,'2 TX + 1 RX • 32-bit float','Rekam dua narasumber dengan mikrofon nirkabel dan kotak pengisi daya.',5,true,id,now()-interval '8 minutes' from categories where position=3;
insert into product_images(product_id,url,position) select id,'/images/9.webp',0 from products where sku='CV-1009';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1010','RØDE Wireless GO II','r-de-wireless-go-ii',4599000,null,150,'Dua kanal • USB-C','Mikrofon klip ringkas untuk wawancara di lapangan.',18,false,id,now()-interval '31 minutes' from categories where position=3;
insert into product_images(product_id,url,position) select id,'/images/10.webp',0 from products where sku='CV-1010';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1011','RØDE VideoMic GO','r-de-videomic-go',1299000,null,73,'3,5 mm • Superkardioid','Fokuskan suara dari arah depan kamera.',4,false,id,now()-interval '30 minutes' from categories where position=3;
insert into product_images(product_id,url,position) select id,'/images/11.webp',0 from products where sku='CV-1011';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1012','Blue Yeti USB','blue-yeti-usb',2199000,null,1550,'USB • 4 pola kutub','Pilih arah tangkapan suara untuk podcast meja.',17,false,id,now()-interval '29 minutes' from categories where position=3;
insert into product_images(product_id,url,position) select id,'/images/12.webp',0 from products where sku='CV-1012';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1013','Godox SL60W','godox-sl60w',1899000,null,1610,'60 W • 5600 K','Lampu studio kontinu dengan reflektor untuk video produk.',3,true,id,now()-interval '12 minutes' from categories where position=4;
insert into product_images(product_id,url,position) select id,'/images/13.webp',0 from products where sku='CV-1013';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1014','Yongnuo YN300 III','yongnuo-yn300-iii',999000,null,680,'300 LED • Bi-color','Sesuaikan suhu warna untuk pengambilan gambar dalam ruangan.',16,false,id,now()-interval '27 minutes' from categories where position=4;
insert into product_images(product_id,url,position) select id,'/images/14.webp',0 from products where sku='CV-1014';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1015','Godox Octa 80','godox-octa-80',599000,null,850,'80 cm • Bowens','Lembutkan bayangan saat memotret wajah.',2,false,id,now()-interval '26 minutes' from categories where position=4;
insert into product_images(product_id,url,position) select id,'/images/15.webp',0 from products where sku='CV-1015';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1016','Ulanzi VL49 RGB','ulanzi-vl49-rgb',349000,314100,101,'RGB • USB-C','Tambahkan aksen warna di latar set kecil.',15,false,id,now()-interval '25 minutes' from categories where position=4;
insert into product_images(product_id,url,position) select id,'/images/16.webp',0 from products where sku='CV-1016';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1017','Ulanzi MT-08 Mini Tripod','ulanzi-mt-08-mini-tripod',249000,null,92,'Ulir 1/4 inci • Meja','Tumpuan ringkas untuk kamera di atas meja.',1,false,id,now()-interval '24 minutes' from categories where position=5;
insert into product_images(product_id,url,position) select id,'/images/17.webp',0 from products where sku='CV-1017';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1018','Beike Q999H','beike-q999h',849000,null,1600,'Aluminium • 156 cm','Tripod lipat untuk foto lanskap saat bepergian.',14,false,id,now()-interval '23 minutes' from categories where position=5;
insert into product_images(product_id,url,position) select id,'/images/18.webp',0 from products where sku='CV-1018';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1019','Sony GP-VPT2BT','sony-gp-vpt2bt',1699000,null,215,'Bluetooth • Grip','Pegangan lipat dengan kendali kamera untuk vlog.',0,false,id,now()-interval '22 minutes' from categories where position=5;
insert into product_images(product_id,url,position) select id,'/images/19.webp',0 from products where sku='CV-1019';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1020','Benro KH25P','benro-kh25p',2499000,null,3400,'Fluid head • 156 cm','Buat gerakan pan halus dengan kepala video.',13,false,id,now()-interval '21 minutes' from categories where position=5;
insert into product_images(product_id,url,position) select id,'/images/20.webp',0 from products where sku='CV-1020';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1021','DJI RS 3 Mini','dji-rs-3-mini',4699000,null,795,'3 sumbu • Beban 2 kg','Stabilkan kamera mirrorless saat merekam sambil berjalan.',26,true,id,now()-interval '20 minutes' from categories where position=6;
insert into product_images(product_id,url,position) select id,'/images/21.webp',0 from products where sku='CV-1021';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1022','DJI Osmo Mobile 6','dji-osmo-mobile-6',2099000,null,309,'3 sumbu • Lipat','Ikuti subjek dengan ponsel selama perjalanan.',12,false,id,now()-interval '19 minutes' from categories where position=6;
insert into product_images(product_id,url,position) select id,'/images/22.webp',0 from products where sku='CV-1022';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1023','Zhiyun Smooth Q4','zhiyun-smooth-q4',1799000,null,370,'3 sumbu • Ponsel','Ambil sudut tinggi dengan tongkat yang bisa diperpanjang.',25,false,id,now()-interval '18 minutes' from categories where position=6;
insert into product_images(product_id,url,position) select id,'/images/23.webp',0 from products where sku='CV-1023';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1024','DJI RS 4','dji-rs-4',8299000,null,1240,'3 sumbu • Beban 3 kg','Pindah dari video horizontal ke vertikal untuk produksi profesional.',11,false,id,now()-interval '17 minutes' from categories where position=6;
insert into product_images(product_id,url,position) select id,'/images/24.webp',0 from products where sku='CV-1024';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1025','Lowepro ProTactic BP 350','lowepro-protactic-bp-350',3199000,2879100,2120,'Tas kamera • 16 L','Pisahkan lensa dan bodi dengan sekat yang dapat disesuaikan.',24,false,id,now()-interval '16 minutes' from categories where position=7;
insert into product_images(product_id,url,position) select id,'/images/25.webp',0 from products where sku='CV-1025';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1026','SDXC Pro 256 GB','sdxc-pro-256-gb',2699000,null,12,'UHS-II • V90','Media penyimpanan cepat untuk pengambilan video.',10,false,id,now()-interval '15 minutes' from categories where position=7;
insert into product_images(product_id,url,position) select id,'/images/26.webp',0 from products where sku='CV-1026';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1027','Sony NP-FZ100','sony-np-fz100',1299000,null,83,'2280 mAh • 7,2 V','Baterai cadangan untuk sesi pemotretan panjang.',23,false,id,now()-interval '14 minutes' from categories where position=7;
insert into product_images(product_id,url,position) select id,'/images/27.webp',0 from products where sku='CV-1027';
insert into products(sku,name,slug,price,discount_price,weight,specifications,description,stock,is_featured,category_id,created_at)
 select 'CV-1028','K&F Concept CPL 67mm','k-f-concept-cpl-67mm',499000,null,52,'67 mm • Polarisasi','Kurangi pantulan pada permukaan air dan kaca.',9,false,id,now()-interval '13 minutes' from categories where position=7;
insert into product_images(product_id,url,position) select id,'/images/28.webp',0 from products where sku='CV-1028';
insert into promotion_products(product_id,promotion_id) select p.id,m.id from products p cross join promotions m where m.name='Pilihan Kreator' and p.sku in ('CV-1001','CV-1013');


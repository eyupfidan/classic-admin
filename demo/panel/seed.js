// The Turkish data is the seed object of the original panel.js.
export const tr = {
  site: 'Rota Defteri',
  domain: 'rotadefteri.example',
  author: 'Deniz Aksoy',
  defaultCategory: 'Genel',
  categories: ['Gezi rehberleri', 'Seyahat notları', 'Fotoğraf', 'Kültür ve sanat', 'Genel'],
  tags: ['Kapadokya', 'Göreme', 'gün doğumu', 'İstanbul'],
  media: [
    { id: 1, src: 'images/kapadokya.jpg', alt: 'Kapadokya vadisinde gün doğumu' },
    { id: 2, src: 'images/goreme.jpg', alt: 'Göreme üzerinde sıcak hava balonları' },
    { id: 3, src: 'images/balonlar.jpg', alt: 'Gün ışığında sarı balon' },
  ],
  comments: [
    { id: 1, author: 'Ege Tuna', date: '2026-12-29T18:05:00', state: 'pending', post: 2, text: 'Hangi iskeleden bindiniz? Haftaya ben de gideceğim.' },
    { id: 2, author: 'Ada Kaya', date: '2026-12-18T09:12:00', state: 'approved', post: 2, text: 'Okurken deniz kokusunu duydum. Teşekkürler.' },
    { id: 3, author: 'Mira', date: '2026-12-20T21:40:00', state: 'approved', post: 4, text: 'Fotoğraflar çok güzel. Konuk yazı kabul ediyor musunuz?' },
    { id: 4, author: 'Cheap Flights', date: '2026-12-21T03:14:00', state: 'spam', post: 2, text: 'En ucuz bilet, hemen tıkla!!!' },
  ],
  users: [
    { id: 1, name: 'Deniz Aksoy', email: 'deniz@rotadefteri.example', role: 'admin' },
    { id: 2, name: 'Ada Kaya', email: 'ada@rotadefteri.example', role: 'editor' },
    { id: 3, name: 'Ege Tuna', email: 'ege@rotadefteri.example', role: 'author' },
  ],
  menu: [
    { id: 'home', label: 'Ana sayfa', type: 'Özel bağlantı', url: '/', depth: 0 },
    { id: 'travel', label: 'Gezi rehberleri', type: 'Kategori', url: '/category/gezi-rehberleri', depth: 0 },
    { id: 'photo', label: 'Fotoğraf', type: 'Kategori', url: '/category/fotograf', depth: 1 },
    { id: 'about', label: 'Hakkımızda', type: 'Sayfa', url: '/hakkimizda', depth: 0 },
  ],
  items: [
    {
      id: 1,
      type: 'post',
      title: 'Kapadokya’da gün doğumu',
      slug: 'kapadokyada-gun-dogumu',
      state: 'draft',
      access: 'public',
      date: '2026-12-28T09:42:00',
      cats: ['Gezi rehberleri', 'Seyahat notları'],
      tags: ['Kapadokya', 'Göreme'],
      cover: 2,
      excerpt: 'Göreme sokaklarından Kızılçukur’a uzanan bir sabah yürüyüşü.',
      body: `<p>Göreme’de gün, uzaktan gelen bir uğultuyla başlıyor. Terasa çıktığımda ilk balonlar çoktan peribacalarının üzerinde yükselmişti. Elimde çay, sırtımda ince bir hırka, gökyüzünün renk değiştirmesini izledim.</p>
<p><img src="images/kapadokya.jpg" alt="Kapadokya vadisinde gün doğumu"></p>
<h2>İlk durak: Aydın Kırağı</h2>
<p>Göreme’nin dar sokaklarını takip edip seyir tepesine vardığımızda güneş henüz sırtların gerisindeydi. Aşağıdaki evlerin bacalarından çıkan duman, bir süre havada asılı kaldı.</p>
<p>Fotoğraf makinesini çantadan çıkardım. Önümden geçen kırmızı balonu kadraja alırken yanımdaki çocuk, gökyüzündeki balonları tek tek saymaya başladı.</p>
<h2>Vadiye doğru</h2>
<p>Kahvaltıdan sonra patikaya döndük. Üzüm bağları boyunca yürürken sabah tepeden gördüğümüz taş evler bu kez yukarıda, küçücük kalmıştı.</p>`,
    },
    {
      id: 2,
      type: 'post',
      title: 'Vapurla bir İstanbul öğleden sonrası',
      slug: 'vapurla-istanbul',
      state: 'published',
      access: 'public',
      date: '2026-12-17T13:20:00',
      cats: ['Seyahat notları'],
      tags: ['İstanbul'],
      body: '<p>Karaköy iskelesinden kalkan vapurun arkasında köpüklü bir yol açıldı. Kadıköy’e kadar güvertede oturdum.</p>',
    },
    {
      id: 3,
      type: 'post',
      title: 'Seyahat fotoğrafçılığı için çantamda neler var?',
      slug: 'fotograf-cantam',
      state: 'draft',
      access: 'public',
      date: '2026-12-09T12:30:00',
      cats: ['Fotoğraf'],
      tags: [],
      body: '<p>Tek gövde, bir sabit lens ve yedek pil. Birkaç günlük yürüyüşlerde yükümü bu üç parçayla sınırlıyorum.</p>',
    },
    {
      id: 4,
      type: 'page',
      title: 'Hakkımızda',
      slug: 'hakkimizda',
      state: 'published',
      access: 'public',
      date: '2026-11-22T10:05:00',
      cats: [],
      tags: [],
      body: '<p>Rota Defteri, yollarda tuttuğumuz notları ve çektiğimiz fotoğrafları bir araya getiriyor.</p>',
    },
  ],
};

export const en = {
  site: 'Rota Defteri',
  domain: 'rotadefteri.example',
  author: tr.author,
  defaultCategory: 'General',
  categories: ['Travel guides', 'Travel notes', 'Photography', 'Arts and culture', 'General'],
  tags: ['Cappadocia', 'Göreme', 'sunrise', 'Istanbul'],
  media: [
    { id: 1, src: 'images/kapadokya.jpg', alt: 'Sunrise in a Cappadocia valley' },
    { id: 2, src: 'images/goreme.jpg', alt: 'Hot air balloons over Göreme' },
    { id: 3, src: 'images/balonlar.jpg', alt: 'Yellow balloon in the sunlight' },
  ],
  comments: [
    { id: 1, author: 'Ege Tuna', date: '2026-12-29T18:05:00', state: 'pending', post: 2, text: 'Which pier did you leave from? I am going next weekend.' },
    { id: 2, author: 'Ada Kaya', date: '2026-12-18T09:12:00', state: 'approved', post: 2, text: 'I could almost smell the sea. Thank you.' },
    { id: 3, author: 'Mira', date: '2026-12-20T21:40:00', state: 'approved', post: 4, text: 'I love the photos. Do you accept guest posts?' },
    { id: 4, author: 'Cheap Flights', date: '2026-12-21T03:14:00', state: 'spam', post: 2, text: 'Best prices, click now!!!' },
  ],
  users: [
    { id: 1, name: 'Deniz Aksoy', email: 'deniz@rotadefteri.example', role: 'admin' },
    { id: 2, name: 'Ada Kaya', email: 'ada@rotadefteri.example', role: 'editor' },
    { id: 3, name: 'Ege Tuna', email: 'ege@rotadefteri.example', role: 'author' },
  ],
  menu: [
    { id: 'home', label: 'Home', type: 'Custom Link', url: '/', depth: 0 },
    { id: 'travel', label: 'Travel guides', type: 'Category', url: '/category/travel-guides', depth: 0 },
    { id: 'photo', label: 'Photography', type: 'Category', url: '/category/photography', depth: 1 },
    { id: 'about', label: 'About us', type: 'Page', url: '/about-us', depth: 0 },
  ],
  items: [
    {
      id: 1,
      type: 'post',
      title: 'Sunrise in Cappadocia',
      slug: 'sunrise-in-cappadocia',
      state: 'draft',
      access: 'public',
      date: '2026-12-28T09:42:00',
      cats: ['Travel guides', 'Travel notes'],
      tags: ['Cappadocia', 'Göreme'],
      cover: 2,
      excerpt: 'A morning walk from the streets of Göreme to Kızılçukur.',
      body: `<p>In Göreme the day starts with a hum from far away. By the time I stepped onto the terrace, the first balloons had long risen above the fairy chimneys. With a glass of tea in my hand and a thin cardigan on my back, I watched the sky change color.</p>
<p><img src="images/kapadokya.jpg" alt="Sunrise in a Cappadocia valley"></p>
<h2>First stop: Aydın Kırağı</h2>
<p>When we had followed the narrow streets of Göreme up to the viewpoint, the sun was still behind the ridge. Smoke from the chimneys below hung in the air for a while.</p>
<p>I took the camera out of my bag. As I framed the red balloon passing in front of me, the child next to me began to count the balloons in the sky one by one.</p>
<h2>Towards the valley</h2>
<p>After breakfast we went back to the path. As we walked along the vineyards, the stone houses we had seen from the hill were now tiny, high above us.</p>`,
    },
    {
      id: 2,
      type: 'post',
      title: 'An Istanbul afternoon on the ferry',
      slug: 'istanbul-by-ferry',
      state: 'published',
      access: 'public',
      date: '2026-12-17T15:10:00',
      cats: ['Travel notes'],
      tags: ['Istanbul'],
      body: '<p>The ferry left the Karaköy pier and drew a trail of foam behind it. I sat on the deck all the way to Kadıköy.</p>',
    },
    {
      id: 3,
      type: 'post',
      title: 'What is in my bag for travel photography?',
      slug: 'my-camera-bag',
      state: 'draft',
      access: 'public',
      date: '2026-12-09T12:30:00',
      cats: ['Photography'],
      tags: [],
      body: '<p>One body, one prime lens and a spare battery. On walks of a few days I limit my load to these three pieces.</p>',
    },
    {
      id: 4,
      type: 'page',
      title: 'About us',
      slug: 'about-us',
      state: 'published',
      access: 'public',
      date: '2026-11-22T10:05:00',
      cats: [],
      tags: [],
      body: '<p>Rota Defteri collects the notes we keep and the photos we take on the road.</p>',
    },
  ],
};

export const seeds = { en, tr };

# Oy Sayacı

Birden fazla kategoride oyları eş zamanlı takip etmeyi, toplu oy eklemeyi ve rakip sonuçlarıyla karşılaştırmayı sağlayan PHP tabanlı küçük bir web uygulaması.

## Özellikler

- Kategori bazlı oy artırma, azaltma ve toplu ekleme
- Düzenli aralıklarla otomatik veri eşitleme
- Tüm sonuçları görüntüleyen yönetim ekranı
- Kategori bazlı rakip ve oy farkı takibi
- Dosya tabanlı JSON depolama

## Gereksinimler

- PHP 7.4 veya üzeri
- JSON dosyalarına yazma izni olan bir web sunucusu

## Yerelde çalıştırma

Proje dizininde PHP geliştirme sunucusunu başlatın:

```bash
php -S localhost:8000
```

Ardından aşağıdaki adresleri açın:

- Oy sayacı: `http://localhost:8000`
- Yönetim paneli: `http://localhost:8000/admin.html`
- Rakip takibi: `http://localhost:8000/rakipler/`

## Veri dosyaları

- `data.json`: Kategori tanımları
- `votes.json`: Güncel oy sayıları
- `rakipler.json`: Rakip kayıtları

Uygulamanın çalıştığı kullanıcının `votes.json` ve `rakipler.json` dosyalarına yazma yetkisi olmalıdır.

## Güvenlik notu

Bu proje küçük ve kontrollü ağlarda kullanım için hazırlanmıştır. Genel internete açmadan önce yönetim işlemlerine kimlik doğrulama, CSRF koruması ve istek sınırlandırma eklenmesi önerilir.

## Lisans

Bu depoda henüz bir lisans tanımlanmamıştır. Yeniden kullanım koşullarını belirtmek için uygun bir `LICENSE` dosyası ekleyin.

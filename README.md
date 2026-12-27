# Fiyat Saati

[Bu fiyat saat kaça ait?](https://maydalabs.github.io/fiyat-saati/)

Gecikme uyarısı tek başına işlem saatini söyler mi? Aynı fiyatları iki arayüzde karşılaştır. Önce yalnızca uyarıyı, ardından işlem saatini de gösteren sürümü dene. Dört örneğin ardından zaman çizelgesinde saati 12.35’ten 12.36’ya getir.

## Örneğin sınırları

[Midas’ın bilgilendirmesi](https://www.getmidas.com/canli-borsa/) bu sorunun çıkış noktası. Tasarım bağımsızdır. Tüm fiyatlar, ekranlar ve işlem dizileri kurgusaldır. Çizgiler işlem sırasını gösterir, zaman aralıkları eşit olmak zorunda değildir. Saatler UTC olarak verilmiştir.

İlk sorudaki işlem dizisini kullanan zaman çizelgesinde gecikme örnek olarak tam 15 dakikadır. Her adımda sınırı geçmeyen en yeni işlem seçilir. Canlı veri alınmaz ve cevaplar saklanmaz. Bu bir karşılaştırma aracıdır. Gerçek bir deneyde her katılımcı yalnızca bir sürümü görür.

## Çalıştırma

Derleme veya bağımlılık gerekmez. GitHub Pages kaynağı ana dalın `docs` dizinidir. Yerel önizleme için `python3 -m http.server --bind 127.0.0.1 --directory docs` kullanılabilir. Modeli `node --test test.cjs`, sayfa yapısını `python3 -B -m unittest` ile kontrol edin.

Mehmet Emin Mayda tarafından Codex desteğiyle hazırlandı.

'use strict';
const Fiyat = (() => {
  // Each strip contains 24 consecutive fictional trades, represented in kuruş.
  const trades = [12671,12688,12681,12693,12702,12698,12719,12712,12728,12736,12734,12715,
    12721,12703,12707,12723,12739,12751,12746,12755,12738,12744,12732,12740,
    12761,12754,12780,12772,12791,12778,12803,12810];
  const base = trades.slice(0,24), latest = trades.slice(-24);
  const prices = n => (n/100).toFixed(2).replace('.',',') + ' TL';
  const hm = n => '12.' + String(n).padStart(2,'0');
  const tape = [[8,12740],[21,12761],[23,12754],[25,12780],[26,12772],[27,12791],[28,12778],[29,12803],[30,12810]];
  function replay(minute) {
    if(!Number.isInteger(minute) || minute<30 || minute>50) throw new RangeError('Saat aralık dışında');
    const cutoff = minute - 15;
    const k=tape.filter(([time])=>time<=cutoff).length-1;
    const [time,price]=tape[k];
    return {minute,cutoff,time,price,age:minute-time,k};
  }
  const scenarios = [
    {tab:'Seyrek işlem', now:'12.30 UTC', a:base,b:latest,times:['12.08','12.30'],
      question:'Hangi ekrandaki işlem daha eski?',
      answers:['Webdeki','Uygulamadaki','İkisi de aynı dakikada','Bu bilgilerle belirlenemez'],correct:0,
      explain:'Webdeki son işlem 12.08’de. Uygulamadaki işlem 12.30’da. Arada 22 dakika var. Yalnızca gecikmeyi bilmek, son işlemin saatini bulmaya yetmez.',
      limited:'Uyarı yalnızca web verisinin gecikmeli olduğunu söylüyor. Uygulamadaki işlemin zamanını da bilmeden iki işlemi kesin olarak sıralayamayız.'},
    {tab:'İki işlem',now:'12.30 UTC',a:base,b:latest,times:['12.15','12.30'],
      question:'İki işlem arasında kaç dakika var?',
      answers:['5 dakika','15 dakika','30 dakika','Bu bilgilerle belirlenemez'],correct:1,
      explain:'12.15 ile 12.30 arasında 15 dakika var. Bu örnekte süreler eşit çıktı. Başka bir işlem dizisinde fark daha büyük olabilir.',
      limited:'Webdeki uyarı en az 15 dakikalık bir gecikme olduğunu söylüyor. İki işlemin zaman farkını bulmak için her ikisinin de işlem saatini bilmek gerekir.'},
    {tab:'Eksik veri',now:'12.30 UTC',a:base,b:base,times:[null,null],
      question:'İki işlem aynı dakikada mı gerçekleşti?',
      answers:['Evet','Hayır','Bu bilgilerle belirlenemez'],correct:2,
      explain:'İki ekranda aynı fiyatı görmek, işlem saatlerinin aynı olduğunu kanıtlamaz. Eksik saatin yerine sayfanın yenilendiği anı yazmak yanıltıcı olur.',
      limited:'Aynı fiyat farklı zamanlarda görülebilir. İşlem saati olmadan yalnızca fiyatları karşılaştırabiliriz.'},
    {tab:'Kapalı piyasa',now:'Cumartesi · 12.30 UTC',a:latest,b:latest,times:['Cuma 14.55','Cuma 14.55'],closed:true,
      question:'İki ekranda görünen işlemler hangi güne ait?',
      answers:['Cumartesi','Cuma','Farklı günlere','Bu bilgilerle belirlenemez'],correct:1,
      explain:'İki ekran da cuma gününü gösteriyor. Cumartesi sayfayı yenilemek yeni bir işlem yaratmaz. Saatlerin dakika düzeyinde eşleşmesi, iki kaydın aynı işleme ait olduğunu kanıtlamaz.',
      limited:'Piyasanın kapalı olması işlemin gününü söylemez. Son işlem cuma günü de, daha önce de gerçekleşmiş olabilir.'}
  ];
  function grade(i,full,pick) {
    const s=scenarios[i];
    if (!s || !Number.isInteger(pick) || pick<0 || pick>=s.answers.length) throw new RangeError('Yanıt aralık dışında');
    const correctIndex=full?s.correct:s.answers.length-1;
    return {correct:pick===correctIndex,answer:s.answers[correctIndex],why:full?s.explain:s.limited};
  }
  return {prices,hm,replay,tape,scenarios,grade};
})();
if(typeof module!=='undefined')module.exports=Fiyat;

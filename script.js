const country=document.getElementById("country")
const city=document.getElementById("city")
const submit=document.getElementById("submit")
const time=document.getElementById("time")

const prayertime={Fajr:"الفجر" , Sunrise:"الضحى" ,
                  Dhuhr:"الظّهر", Asr:"العصر" ,
                  Maghrib:"المغرب",Isha:"العشاء"}

async function getprayertime() {
    const co=country.value.trim() 
    const ci=city.value.trim()
     
    if(!co||!ci){
        time.innerHTML=`<div class="err">الرّجاء إدخال الدّولة والمدينة </div>`
        return; 
}
 
    try{ 
    const geoUrl = `https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(ci)}&country=${encodeURIComponent(co)}&format=json&addressdetails=1&limit=1`;
    const geoResp = await fetch(geoUrl);
    const geoData = await geoResp.json();

    if (!geoData || geoData.length === 0) {
      throw new Error("لم يتم العثور على هذا المكان، تأكد من كتابةأو صحّة بيانات المدينة والدولة");
    }

    const lat = geoData[0].lat;
    const lon = geoData[0].lon;

    const timingsUrl = `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=4`;
    const resp= await fetch(timingsUrl);
    const json = await resp.json();
       
         if(json.code!==200 ||!json.data)
            throw new Error("حدث خطأ في العثور على البيانات");
         
          const {timings,date}=json.data
          const hijri=date.hijri 
          const gregorian=date.gregorian 

          const iconsList = [
            "wb_twilight",
            "wb_sunny",
            "light_mode",
            "partly_cloudy_day",
            "nights_stay",
            "dark_mode",
            "bedtime"
            ];

          let cardsHtml=""
          let index = 0;
          for(const [key,info] of Object.entries(prayertime))
          { const iconName = iconsList[index] || "schedule";
            cardsHtml+=`<div class="card"> 
                        <span class="material-symbols-outlined">${iconName}</span>
                        <div class="nameofprayer">${info}</div>
                          <div>${timings[key]}</div>
            </div>
            `
            index++;
            }
          time.innerHTML=`<div class="date">
          <div><p><span class="material-symbols-outlined">
             bedtime</span><strong>التاريخ الهجري :</strong> ${hijri.weekday.ar},${hijri.day} ${hijri.month.ar} ${hijri.year} هـ </p></div> 
          <div><p><span class="material-symbols-outlined">
          calendar_today</span><strong>التاريخ الميلادي :</strong> ${Number(gregorian.day)} ${gregorian.month.en}   ${gregorian.year}   </p></div> 
          <div><p><span class="material-symbols-outlined">
           location_on</span><strong> المكان :</strong>${ci},${co}</p></div>  
          </div>
          <div class="tidy">${cardsHtml}</div>
          `
        }
        catch(err){
            time.innerHTML=`<div class="err">${err.message || "حدث خطأ في العثور على البيانات"}</div>`
        }
    }
submit.addEventListener("click", getprayertime) 
 getprayertime ();




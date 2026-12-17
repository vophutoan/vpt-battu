/* Bát Tự Phú Toàn — lõi tính Tứ Trụ (Bước 1)
   Quy ước của Bát Tự Phú Toàn (ghi rõ, không mạo nhận là duy nhất đúng):
   - Trụ năm đổi tại thời khắc Lập Xuân (kinh độ Mặt Trời biểu kiến 315°).
   - Trụ tháng đổi tại 12 tiết (kinh độ Mặt Trời là bội số của 30°, lệch 15°).
   - Trụ ngày theo chu kỳ 60 ngày liên tục qua Julian Day Number.
   - Giờ Tý muộn 23:00–23:59 tính sang trụ ngày hôm sau (một phái khác giữ ngày cũ;
     Bát Tự Phú Toàn cảnh báo khi sinh trong khung này).
   - Chưa hiệu chỉnh chân thái dương thời theo kinh độ nơi sinh.
*/
(function (global) {
  'use strict';

  var CAN = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
  var CAN_ELEM = ['Mộc','Mộc','Hỏa','Hỏa','Thổ','Thổ','Kim','Kim','Thủy','Thủy'];
  var CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  var CHI_ELEM = ['Thủy','Thổ','Mộc','Mộc','Thổ','Hỏa','Hỏa','Thổ','Kim','Kim','Thổ','Thủy'];
  var CON_GIAP = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  var NAP_AM = ['Hải Trung Kim','Lư Trung Hỏa','Đại Lâm Mộc','Lộ Bàng Thổ','Kiếm Phong Kim',
    'Sơn Đầu Hỏa','Giản Hạ Thủy','Thành Đầu Thổ','Bạch Lạp Kim','Dương Liễu Mộc',
    'Tuyền Trung Thủy','Ốc Thượng Thổ','Tích Lịch Hỏa','Tùng Bách Mộc','Trường Lưu Thủy',
    'Sa Trung Kim','Sơn Hạ Hỏa','Bình Địa Mộc','Bích Thượng Thổ','Kim Bạch Kim',
    'Phú Đăng Hỏa','Thiên Hà Thủy','Đại Trạch Thổ','Thoa Xuyến Kim','Tang Đố Mộc',
    'Đại Khê Thủy','Sa Trung Thổ','Thiên Thượng Hỏa','Thạch Lựu Mộc','Đại Hải Thủy'];
  // Tàng can theo chi (bản khí đứng đầu)
  var TANG_CAN = [[9],[5,9,7],[0,2,4],[1],[4,1,9],[2,6,4],[3,5],[5,3,1],[6,8,4],[7],[4,7,3],[8,0]];
  var TRUONG_SINH = ['Trường Sinh','Mộc Dục','Quan Đới','Lâm Quan','Đế Vượng','Suy','Bệnh','Tử','Mộ','Tuyệt','Thai','Dưỡng'];
  // Chi bắt đầu Trường Sinh theo can ngày; can dương đi thuận, can âm đi nghịch
  var TS_START = [11,6,2,9,2,9,5,0,8,3];
  var ELEM_ORDER = ['Mộc','Hỏa','Thổ','Kim','Thủy']; // tương sinh theo thứ tự này

  // 12 tiết mở tháng: [tên, kinh độ Mặt Trời, chi tháng, tháng dương lịch xấp xỉ, ngày xấp xỉ]
  var JIE = [
    ['Tiểu Hàn',285,1,1,6],['Lập Xuân',315,2,2,4],['Kinh Trập',345,3,3,6],
    ['Thanh Minh',15,4,4,5],['Lập Hạ',45,5,5,6],['Mang Chủng',75,6,6,6],
    ['Tiểu Thử',105,7,7,7],['Lập Thu',135,8,8,8],['Bạch Lộ',165,9,9,8],
    ['Hàn Lộ',195,10,10,8],['Lập Đông',225,11,11,7],['Đại Tuyết',255,0,12,7]
  ];

  function mod(n,m){ return ((n % m) + m) % m; }
  function isYangCan(c){ return c % 2 === 0; }

  function jdn(y,m,d){
    var a = Math.floor((14-m)/12), yy = y + 4800 - a, mm = m + 12*a - 3;
    return d + Math.floor((153*mm+2)/5) + 365*yy + Math.floor(yy/4)
         - Math.floor(yy/100) + Math.floor(yy/400) - 32045;
  }
  // Chỉ số hoa giáp 0=Giáp Tý. Neo kiểm chứng: 01/01/2000 = Mậu Ngọ (54),
  // 07/01/2000 = Giáp Tý, 01/01/2024 = Giáp Tý, 01/10/1949 = Giáp Tý.
  function dayIndex(y,m,d){ return mod(jdn(y,m,d) + 49, 60); }

  // Kinh độ hoàng đạo biểu kiến của Mặt Trời (Meeus, Astronomical Algorithms, ch.25)
  // Độ chính xác công bố của thuật toán rút gọn: khoảng 0,01 độ.
  function sunLongitude(dateUTC){
    var jd = dateUTC.getTime()/86400000 + 2440587.5;
    var T = (jd - 2451545.0)/36525;
    var L0 = mod(280.46646 + T*(36000.76983 + 0.0003032*T), 360);
    var M = 357.52911 + T*(35999.05029 - 0.0001537*T);
    var Mr = M*Math.PI/180;
    var C = (1.914602 - T*(0.004817 + 0.000014*T))*Math.sin(Mr)
          + (0.019993 - 0.000101*T)*Math.sin(2*Mr)
          + 0.000289*Math.sin(3*Mr);
    var trueLong = L0 + C;
    var omega = 125.04 - 1934.136*T;
    var apparent = trueLong - 0.00569 - 0.00478*Math.sin(omega*Math.PI/180);
    return mod(apparent, 360);
  }
  function angDiff(a,b){ var d = mod(a-b,360); return d > 180 ? d-360 : d; }

  // Thời khắc (UTC ms) Mặt Trời đạt kinh độ target quanh mốc xấp xỉ
  function jieMoment(year, jie){
    var approx = Date.UTC(year, jie[3]-1, jie[4], 12, 0, 0);
    var lo = approx - 4*86400000, hi = approx + 4*86400000;
    for (var i=0;i<60;i++){
      var mid = (lo+hi)/2;
      var diff = angDiff(sunLongitude(new Date(mid)), jie[1]);
      if (diff < 0) lo = mid; else hi = mid;
    }
    return (lo+hi)/2;
  }
  function lapXuanMoment(year){ return jieMoment(year, JIE[1]); }

  function thapThan(dayCan, otherCan){
    var de = ELEM_ORDER.indexOf(CAN_ELEM[dayCan]);
    var oe = ELEM_ORDER.indexOf(CAN_ELEM[otherCan]);
    var sameYY = isYangCan(dayCan) === isYangCan(otherCan);
    var rel = mod(oe - de, 5);
    if (rel === 0) return sameYY ? 'Tỷ Kiên' : 'Kiếp Tài';
    if (rel === 1) return sameYY ? 'Thực Thần' : 'Thương Quan';   // nhật chủ sinh ra
    if (rel === 2) return sameYY ? 'Thiên Tài' : 'Chính Tài';     // nhật chủ khắc
    if (rel === 3) return sameYY ? 'Thất Sát' : 'Chính Quan';     // khắc nhật chủ
    return sameYY ? 'Thiên Ấn' : 'Chính Ấn';                      // sinh nhật chủ
  }

  function truongSinh(dayCan, chi){
    var start = TS_START[dayCan];
    var step = isYangCan(dayCan) ? mod(chi - start, 12) : mod(start - chi, 12);
    return TRUONG_SINH[step];
  }

  function pillar(can, chi, dayCan){
    var idx = null;
    for (var i=0;i<60;i++){ if (i%10===can && i%12===chi){ idx=i; break; } }
    return {
      can: can, chi: chi, index: idx,
      canName: CAN[can], chiName: CHI[chi],
      name: CAN[can] + ' ' + CHI[chi],
      canElem: CAN_ELEM[can], chiElem: CHI_ELEM[chi],
      canYY: isYangCan(can) ? 'Dương' : 'Âm',
      napAm: idx === null ? null : NAP_AM[Math.floor(idx/2)],
      thapThan: (dayCan === null || dayCan === undefined) ? null : thapThan(dayCan, can),
      truongSinh: (dayCan === null || dayCan === undefined) ? null : truongSinh(dayCan, chi),
      tangCan: TANG_CAN[chi].map(function(c){
        return { can:c, name:CAN[c], elem:CAN_ELEM[c],
                 thapThan:(dayCan===null||dayCan===undefined)?null:thapThan(dayCan,c) };
      })
    };
  }

  /* input: {year,month,day,hour,minute, tzOffsetHours, unknownHour}
     Giờ nhập là giờ địa phương nơi sinh; tzOffsetHours ví dụ Việt Nam = 7. */
  function compute(input){
    var warnings = [];
    var tz = (input.tzOffsetHours === undefined ? 7 : input.tzOffsetHours);
    var hour = input.unknownHour ? 12 : input.hour;
    var minute = input.unknownHour ? 0 : (input.minute || 0);
    var birthUTC = Date.UTC(input.year, input.month-1, input.day, hour, minute) - tz*3600000;

    // --- Trụ năm theo Lập Xuân ---
    var lx = lapXuanMoment(input.year);
    var solarYear = birthUTC >= lx ? input.year : input.year - 1;
    var yearIdx = mod(solarYear - 4, 60);
    var yearCan = yearIdx % 10, yearChi = yearIdx % 12;
    if (Math.abs(birthUTC - lx) <= 86400000)
      warnings.push({type:'lap-xuan', text:'Sinh trong vòng 1 ngày quanh thời khắc Lập Xuân: trụ năm đổi đúng tại thời khắc giao tiết. Nếu giờ sinh ghi trong giấy tờ lệch vài giờ, trụ năm có thể thuộc năm Can Chi kề bên.'});

    // --- Trụ tháng theo 12 tiết ---
    var candidates = [];
    [input.year-1, input.year, input.year+1].forEach(function(y){
      JIE.forEach(function(jie){ candidates.push({jie:jie, at:jieMoment(y,jie), calYear:y}); });
    });
    candidates.sort(function(a,b){ return a.at-b.at; });
    var current = null, next = null;
    for (var i=0;i<candidates.length;i++){
      if (candidates[i].at <= birthUTC) current = candidates[i];
      else { next = candidates[i]; break; }
    }
    var monthChi = current.jie[2];
    // Can tháng Dần suy từ can năm (Ngũ Hổ Độn), các tháng sau tiến dần
    var danCan = mod((yearCan % 5)*2 + 2, 10);
    var monthOffset = mod(monthChi - 2, 12);
    var monthCan = mod(danCan + monthOffset, 10);
    var nearestJieDist = Math.min(Math.abs(birthUTC-current.at), next ? Math.abs(next.at-birthUTC) : Infinity);
    if (nearestJieDist <= 86400000 && Math.abs(birthUTC-lx) > 86400000)
      warnings.push({type:'tiet-khi', text:'Sinh trong vòng 1 ngày quanh thời khắc giao tiết (' + current.jie[0] + (next ? ' / ' + next.jie[0] : '') + '): trụ tháng đổi đúng tại thời khắc giao tiết, giờ sinh lệch có thể làm trụ tháng khác đi.'});

    // --- Trụ ngày (+ quy ước giờ Tý muộn) ---
    var dayDate = {y:input.year, m:input.month, d:input.day};
    var lateZi = !input.unknownHour && hour === 23;
    if (lateZi){
      var nd = new Date(Date.UTC(input.year, input.month-1, input.day) + 86400000);
      dayDate = {y:nd.getUTCFullYear(), m:nd.getUTCMonth()+1, d:nd.getUTCDate()};
      warnings.push({type:'ty-muon', text:'Sinh giờ Tý muộn (23:00–23:59). Bát Tự Phú Toàn tính trụ ngày sang ngày hôm sau theo một quy ước phổ biến; một phái khác giữ nguyên ngày cũ. Đây là điểm khác nhau giữa các trường phái, cần biết để đối chiếu khi xem ở nơi khác.'});
    }
    if (!input.unknownHour && hour === 0)
      warnings.push({type:'ty-som', text:'Sinh giờ Tý sớm (00:00–00:59): Bát Tự Phú Toàn tính trụ ngày theo đúng ngày dương lịch ghi trên giấy tờ.'});
    var dIdx = dayIndex(dayDate.y, dayDate.m, dayDate.d);
    var dayCan = dIdx % 10, dayChi = dIdx % 12;

    // --- Trụ giờ ---
    var hourPillar = null, hourChi = null;
    if (!input.unknownHour){
      hourChi = Math.floor(mod(hour + 1, 24) / 2);
      var hourCan = mod((dayCan % 5)*2 + hourChi, 10); // Ngũ Thử Độn
      hourPillar = pillar(hourCan, hourChi, dayCan);
      var minsInBranch = mod(hour*60 + minute + 60, 120);
      if (minsInBranch <= 30 || minsInBranch >= 90)
        warnings.push({type:'gan-gio', text:'Giờ sinh nằm gần ranh giới đổi giờ Can Chi (các khung giờ đổi lúc giờ lẻ: 23, 1, 3, 5...). Nếu giờ sinh chỉ nhớ áng chừng, trụ giờ có thể thuộc khung kề bên.'});
    } else {
      warnings.push({type:'khong-ro-gio', text:'Không rõ giờ sinh: Bát Tự Phú Toàn chỉ lập 3 trụ Năm – Tháng – Ngày. Mọi phân tích ở các bước sau sẽ thiếu trụ giờ và độ tin cậy thấp hơn.'});
    }

    return {
      birthUTC: birthUTC,
      solarYear: solarYear,
      lapXuanUTC: lx,
      monthJie: current.jie[0],
      monthJieAtUTC: current.at,
      nextJie: next ? next.jie[0] : null,
      nextJieAtUTC: next ? next.at : null,
      dayCan: dayCan,
      nhatChu: CAN[dayCan] + ' ' + CAN_ELEM[dayCan],
      pillars: {
        year: pillar(yearCan, yearChi, dayCan),
        month: pillar(monthCan, monthChi, dayCan),
        day: pillar(dayCan, dayChi, dayCan),
        hour: hourPillar
      },
      warnings: warnings
    };
  }

  var api = { CAN:CAN, CHI:CHI, CAN_ELEM:CAN_ELEM, CHI_ELEM:CHI_ELEM, CON_GIAP:CON_GIAP,
    NAP_AM:NAP_AM, TANG_CAN:TANG_CAN, TRUONG_SINH:TRUONG_SINH, JIE:JIE,
    jdn:jdn, dayIndex:dayIndex, sunLongitude:sunLongitude, jieMoment:jieMoment,
    lapXuanMoment:lapXuanMoment, thapThan:thapThan, truongSinh:truongSinh,
    pillar:pillar, compute:compute, mod:mod };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.BatTuCore = api;
})(typeof window !== 'undefined' ? window : globalThis);

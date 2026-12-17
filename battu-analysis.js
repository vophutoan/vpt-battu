/* Bát Tự Phú Toàn — phân tích & vận hạn (Bước 2–4 + lưu thời)
   Mọi điểm số, trọng số, dụng thần trong file này là QUY ƯỚC CỦA BÁT TỰ PHÚ TOÀN,
   ghi rõ cho người dùng, không mạo nhận là chuẩn duy nhất của mọi trường phái. */
(function (global) {
  'use strict';
  var Core = (typeof module !== 'undefined' && module.exports)
    ? require('./battu-core.js') : global.BatTuCore;
  var ELEMS = ['Mộc','Hỏa','Thổ','Kim','Thủy'];
  function mod(n,m){ return ((n % m) + m) % m; }
  function ei(e){ return ELEMS.indexOf(e); }
  function sinh(e){ return ELEMS[mod(ei(e)+1,5)]; }        // e sinh ra hành này
  function duocSinh(e){ return ELEMS[mod(ei(e)-1,5)]; }    // hành sinh ra e
  function khac(e){ return ELEMS[mod(ei(e)+2,5)]; }        // e khắc hành này
  function biKhac(e){ return ELEMS[mod(ei(e)-2,5)]; }      // hành khắc e
  function clamp(v){ return Math.max(0, Math.min(100, Math.round(v))); }

  var ELEM_INFO = {
    'Mộc': {mau:'xanh lá, xanh lục', huong:'Đông, Đông Nam', nghe:'giáo dục, y dược, cây trồng, gỗ, xuất bản, thời trang'},
    'Hỏa': {mau:'đỏ, hồng, tím', huong:'Nam', nghe:'ẩm thực, điện tử, truyền thông, năng lượng, làm đẹp'},
    'Thổ': {mau:'vàng, nâu, be', huong:'Trung tâm, Đông Bắc, Tây Nam', nghe:'bất động sản, xây dựng, nông nghiệp, kho vận, vật liệu'},
    'Kim': {mau:'trắng, xám, bạc, vàng kim', huong:'Tây, Tây Bắc', nghe:'tài chính, cơ khí, công nghệ, kim loại, trang sức'},
    'Thủy': {mau:'đen, xanh dương, xanh biển', huong:'Bắc', nghe:'thương mại, vận tải, du lịch, thủy sản, đồ uống'}
  };

  /* Trọng số quy ước Bát Tự Phú Toàn:
     - Can lộ (kể cả Nhật chủ): 1,0
     - Tàng can trong chi: bản khí 1,0 · trung khí 0,5 · dư khí 0,3
     - Tàng can của chi tháng (lệnh tháng) nhân 1,5 vì tháng sinh chi phối mùa. */
  function elementWeights(chart){
    var w = {}; ELEMS.forEach(function(e){ w[e]=0; });
    var list = [['year',chart.pillars.year],['month',chart.pillars.month],
                ['day',chart.pillars.day],['hour',chart.pillars.hour]];
    list.forEach(function(pair){
      var p = pair[1]; if (!p) return;
      w[p.canElem] += 1.0;
      var mult = pair[0]==='month' ? 1.5 : 1.0;
      var tw = [1.0,0.5,0.3];
      p.tangCan.forEach(function(t,i){ w[t.elem] += tw[i]*mult; });
    });
    var total = ELEMS.reduce(function(s,e){ return s+w[e]; },0);
    var pct = {}; ELEMS.forEach(function(e){ pct[e]= total? w[e]/total*100 : 0; });
    return {weights:w, percent:pct, total:total};
  }

  function analyze(chart){
    var dayElem = Core.CAN_ELEM[chart.dayCan];
    var ew = elementWeights(chart);
    var support = ew.weights[dayElem] + ew.weights[duocSinh(dayElem)]; // Tỷ + Ấn
    var oppose = ew.total - support;
    var ratio = ew.total ? support/ew.total*100 : 50;
    var monthMain = chart.pillars.month.tangCan[0].elem;
    var dacLenh = (monthMain===dayElem || monthMain===duocSinh(dayElem));
    var roots = 0, exposed = 0;
    ['year','month','day','hour'].forEach(function(k){
      var p = chart.pillars[k]; if(!p) return;
      if (p.tangCan.some(function(t){ return t.elem===dayElem; })) roots++;
      if (k!=='day' && (p.canElem===dayElem || p.canElem===duocSinh(dayElem))) exposed++;
    });
    var level, levelText;
    if (ratio >= 62){ level='vuong'; levelText='Nhật chủ vượng rõ'; }
    else if (ratio >= 54){ level='thien-vuong'; levelText='Nhật chủ thiên vượng'; }
    else if (ratio > 46){ level='trung-hoa'; levelText='Nhật chủ gần trung hòa'; }
    else if (ratio > 38){ level='thien-nhuoc'; levelText='Nhật chủ thiên nhược'; }
    else { level='nhuoc'; levelText='Nhật chủ nhược rõ'; }
    var dung, hy, ky, reasons=[];
    if (level==='nhuoc' || level==='thien-nhuoc'){
      dung = duocSinh(dayElem); hy = dayElem;
      ky = [biKhac(dayElem), sinh(dayElem), khac(dayElem)];
      reasons.push('Nhật chủ '+dayElem+' yếu thế (lực hỗ trợ Tỷ + Ấn chiếm '+ratio.toFixed(0)+'% theo trọng số Bát Tự Phú Toàn), nên Bát Tự Phú Toàn đề xuất bổ sung hành '+dung+' sinh cho Nhật chủ làm dụng thần, hành '+hy+' cùng loại làm hỷ thần.');
      reasons.push('Hành '+biKhac(dayElem)+' khắc Nhật chủ, hành '+sinh(dayElem)+' làm Nhật chủ hao lực sinh ra, hành '+khac(dayElem)+' là tài phải hao lực khắc lấy, đều xếp vào kỵ khi Nhật chủ đang nhược.');
    } else if (level==='vuong' || level==='thien-vuong'){
      dung = sinh(dayElem); hy = khac(dayElem);
      ky = [duocSinh(dayElem), dayElem, biKhac(dayElem)];
      reasons.push('Nhật chủ '+dayElem+' đang mạnh (lực hỗ trợ chiếm '+ratio.toFixed(0)+'% theo trọng số Bát Tự Phú Toàn), nên Bát Tự Phú Toàn đề xuất hành '+dung+' để Nhật chủ tiết lực sinh ra làm dụng thần, hành '+khac(dayElem)+' (tài) làm hỷ thần để dùng sức mà sinh tài.');
      reasons.push('Thêm hành '+duocSinh(dayElem)+' sinh trợ hoặc thêm '+dayElem+' cùng loại sẽ càng thừa, xếp vào kỵ. Hành '+biKhac(dayElem)+' khắc chế được nhưng cứng, Bát Tự Phú Toàn xếp kỵ phụ vì dễ gây xung đột.');
    } else {
      var sorted = ELEMS.slice().sort(function(a,b){ return ew.weights[a]-ew.weights[b]; });
      dung = sorted[0]; hy = duocSinh(dung);
      ky = [biKhac(dung)];
      reasons.push('Nhật chủ gần cân bằng (lực hỗ trợ '+ratio.toFixed(0)+'%), Bát Tự Phú Toàn đề xuất bổ khuyết: hành '+dung+' đang ít nhất trong lá số nên lấy làm dụng thần, hành '+hy+' sinh cho '+dung+' làm hỷ thần.');
      reasons.push('Lá số trung hòa là ca khó nhất, các trường phái có thể chọn dụng thần khác nhau; đây chỉ là đề xuất theo quy tắc bổ khuyết của Bát Tự Phú Toàn.');
    }
    if (ratio >= 75 || ratio <= 25)
      reasons.push('Cảnh báo: lá số lệch rất mạnh về một phía, có thể thuộc cách đặc biệt (tòng cách, hóa cách). Bát Tự Phú Toàn chưa xét các cách đặc biệt này, dụng thần đề xuất ở trên có thể không còn đúng, cần người có kinh nghiệm xem trực tiếp.');
    return {dayElem:dayElem, weights:ew.weights, percent:ew.percent, total:ew.total,
      supportRatio:ratio, dacLenh:dacLenh, monthMainElem:monthMain, roots:roots, exposed:exposed,
      chiCount:(chart.pillars.hour?4:3),
      level:level, levelText:levelText, dung:dung, hy:hy, ky:ky, reasons:reasons,
      dungInfo:ELEM_INFO[dung]};
  }

  // --- Quan hệ chi/can ---
  var LUC_HOP = [[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
  var TAM_HOP = [[8,0,4],[2,6,10],[5,9,1],[11,3,7]];
  var HINH3 = [[2,5,8],[1,10,7]];
  var TU_HINH = [4,6,9,11];
  var HAI = [[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]];
  var PHA = [[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]];
  var CAN_HOP = [[0,5],[1,6],[2,7],[3,8],[4,9]];
  function pairIn(list,a,b){ return list.some(function(p){ return (p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a); }); }
  function chiRelations(a,b){
    var r=[];
    if (mod(a-b,12)===6) r.push('Lục Xung');
    if (pairIn(LUC_HOP,a,b)) r.push('Lục Hợp');
    if (a!==b && TAM_HOP.some(function(g){ return g.indexOf(a)>=0 && g.indexOf(b)>=0; })) r.push('Tam Hợp');
    if ((a===0&&b===3)||(a===3&&b===0)) r.push('Tương Hình');
    if (a!==b && HINH3.some(function(g){ return g.indexOf(a)>=0 && g.indexOf(b)>=0; })) r.push('Tương Hình');
    if (a===b && TU_HINH.indexOf(a)>=0) r.push('Tự Hình');
    if (pairIn(HAI,a,b)) r.push('Lục Hại');
    if (pairIn(PHA,a,b)) r.push('Lục Phá');
    return r;
  }
  function canRelations(a,b){
    var r=[];
    if (pairIn(CAN_HOP,a,b)) r.push('Can Hợp');
    if (Math.abs(a-b)===6) r.push('Can Xung');
    return r;
  }

  function elemScore(elem, an, scale){
    if (elem===an.dung) return 12*scale;
    if (elem===an.hy) return 8*scale;
    if (an.ky.indexOf(elem)>=0) return -10*scale;
    return 0;
  }
  /* Chấm điểm một trụ vận (đại vận/lưu niên/nguyệt/nhật/thời) so với lá số.
     Điểm 0–100 là quy ước Bát Tự Phú Toàn: nền 50, cộng trừ theo dụng/hỷ/kỵ và hợp xung. */
  function scorePillar(chart, an, p){
    var notes=[]; var s=50;
    var cs = elemScore(p.canElem, an, 1);
    s += cs;
    notes.push('Can '+p.canName+' hành '+p.canElem+(cs>0?' hợp dụng/hỷ thần':(cs<0?' thuộc kỵ thần':' trung tính'))+' ('+(cs>=0?'+':'')+cs+').');
    var mainElem = p.tangCan[0].elem;
    var bs = elemScore(mainElem, an, 0.85);
    s += bs;
    notes.push('Chi '+p.chiName+' bản khí '+mainElem+(bs>0?' hợp dụng/hỷ thần':(bs<0?' thuộc kỵ thần':' trung tính'))+' ('+(bs>=0?'+':'')+bs.toFixed(0)+').');
    var posName={year:'trụ Năm',month:'trụ Tháng',day:'trụ Ngày',hour:'trụ Giờ'};
    ['year','month','day','hour'].forEach(function(k){
      var q=chart.pillars[k]; if(!q) return;
      chiRelations(p.chi,q.chi).forEach(function(rel){
        var d=0;
        if (rel==='Lục Hợp') d = k==='day'?6:4;
        else if (rel==='Tam Hợp') d=4;
        else if (rel==='Lục Xung') d = k==='day'?-10:(k==='month'?-7:-5);
        else if (rel==='Tương Hình'||rel==='Tự Hình') d=-4;
        else if (rel==='Lục Hại'||rel==='Lục Phá') d=-3;
        s+=d;
        notes.push(rel+' với '+posName[k]+' ('+q.chiName+') ('+(d>=0?'+':'')+d+').');
      });
    });
    canRelations(p.can, chart.dayCan).forEach(function(rel){
      var d = rel==='Can Hợp'?5:-5; s+=d;
      notes.push(rel+' với Nhật chủ ('+(d>=0?'+':'')+d+').');
    });
    return {score:clamp(s), notes:notes};
  }
  function band(score){
    if (score>=75) return 'Rất thuận';
    if (score>=62) return 'Thuận';
    if (score>=50) return 'Bình hòa';
    if (score>=38) return 'Hơi khó';
    return 'Khó, cần thận trọng';
  }
  var TT_MEANING = {
    'Tỷ Kiên':'tự lực, bạn bè ngang hàng, cạnh tranh công bằng',
    'Kiếp Tài':'cạnh tranh, tranh giành, hao tài vì người khác',
    'Thực Thần':'sáng tạo, hưởng thụ, ăn uống, phúc lộc nhẹ nhàng',
    'Thương Quan':'bộc lộ tài năng, phản biện, dễ va chạm cấp trên',
    'Thiên Tài':'tiền bạc linh hoạt, cơ hội ngoài, đầu tư, cha',
    'Chính Tài':'thu nhập ổn định, tiết kiệm, vợ (với nam)',
    'Thất Sát':'áp lực, thử thách, quyền lực cứng, tai nạn cần phòng',
    'Chính Quan':'công danh, chức vụ, kỷ luật, chồng (với nữ)',
    'Thiên Ấn':'học thuật, trực giác, nghề đặc thù, mẹ kế/tâm linh',
    'Chính Ấn':'học hành, bằng cấp, được che chở, mẹ'
  };
  function luanVan(p, score){
    var tt=p.thapThan, b=band(score);
    var money, work, health, love;
    if (tt==='Chính Tài'||tt==='Thiên Tài'){ money='Sao tài lộ diện: có cơ hội tiền bạc rõ hơn thường lệ, hợp thu xếp tài chính, ký kết.'; }
    else if (tt==='Kiếp Tài'){ money='Kiếp Tài chủ tranh giành: giữ tiền chặt, tránh cho vay, hùn hạp mập mờ.'; }
    else if (tt==='Thực Thần'){ money='Thực Thần sinh tài gián tiếp: tiền đến từ nghề tay, sản phẩm, dịch vụ của chính mình.'; }
    else money='Tiền bạc không phải trọng tâm kỳ này, giữ nhịp thu chi ổn định.';
    if (tt==='Chính Quan'){ work='Chính Quan chủ công danh: hợp thi cử, thăng chức, việc cần uy tín và kỷ luật.'; }
    else if (tt==='Thất Sát'){ work='Thất Sát chủ áp lực: việc nặng, cạnh tranh gắt, hợp người dám gánh việc khó, tránh đối đầu vô ích.'; }
    else if (tt==='Thương Quan'){ work='Thương Quan chủ bộc lộ: hợp sáng tạo, thuyết trình, đổi mới; tránh cãi cấp trên, giấy tờ pháp lý.'; }
    else if (tt==='Chính Ấn'||tt==='Thiên Ấn'){ work='Sao Ấn chủ học hành, văn bằng, được người trên nâng đỡ: hợp học thêm, thi chứng chỉ.'; }
    else work='Công việc đi theo nhịp thường, tập trung làm chắc phần của mình.';
    health = score>=62 ? 'Sức khỏe tương đối ổn theo điểm Bát Tự Phú Toàn chấm, vẫn giữ ngủ nghỉ điều độ.'
      : (score>=45 ? 'Sức khỏe bình thường, chú ý mệt mỏi tích lũy, khám định kỳ.'
      : 'Điểm thấp: chú ý sức khỏe, tránh lao lực, đi lại cẩn thận, khám sớm khi có dấu hiệu lạ.');
    if (tt==='Chính Tài'||tt==='Thiên Tài') love='Tình cảm với nam giới dễ có tin vui, gặp người hợp; nữ giới chú ý cân bằng tiền và tình.';
    else if (tt==='Chính Quan'||tt==='Thất Sát') love='Tình cảm với nữ giới dễ có tin vui hoặc bước tiến; nam giới chú ý áp lực trách nhiệm.';
    else if (tt==='Kiếp Tài'||tt==='Tỷ Kiên') love='Dễ có người thứ ba chen vào chuyện tình cảm hoặc bạn bè làm phiền, giữ rõ ràng.';
    else love='Tình cảm êm theo nhịp thường, vun đắp bằng thời gian dành cho nhau.';
    return {band:b, money:money, work:work, health:health, love:love,
      summary:'Kỳ này thiên về '+tt+' ('+TT_MEANING[tt]+'). Đánh giá chung theo điểm Bát Tự Phú Toàn chấm: '+b.toLowerCase()+'.'};
  }

  // --- Đại vận ---
  function daiVan(chart, an, input){
    var yearCanYang = chart.pillars.year.can % 2 === 0;
    var male = input.gender !== 'nu';
    var forward = (male && yearCanYang) || (!male && !yearCanYang);
    var target = forward ? chart.nextJieAtUTC : chart.monthJieAtUTC;
    var days = Math.abs(target - chart.birthUTC)/86400000;
    var startAge = days/3; // quy ước: 3 ngày = 1 năm
    var monthIdx = chart.pillars.month.index;
    var list=[];
    for (var k=0;k<10;k++){
      var idx = mod(monthIdx + (forward?1:-1)*(k+1), 60);
      var p = Core.pillar(idx%10, idx%12, chart.dayCan);
      var sc = scorePillar(chart, an, p);
      var ageFrom = startAge + k*10;
      list.push({pillar:p, thapThan:p.thapThan, score:sc.score, notes:sc.notes,
        ageFrom:ageFrom, ageTo:ageFrom+10,
        yearFrom: Math.floor(input.year + ageFrom), yearTo: Math.floor(input.year + ageFrom + 10)});
    }
    return {forward:forward, startAge:startAge, daysToJie:days, list:list,
      ruleText:'Can năm '+(yearCanYang?'dương':'âm')+', '+(male?'nam':'nữ')+' nên đại vận đi '+(forward?'thuận':'nghịch')+
        '. Tuổi khởi vận tính từ khoảng cách tới tiết khí '+(forward?'kế tiếp':'trước đó')+
        ' ('+days.toFixed(1)+' ngày, quy ước 3 ngày = 1 năm) ra khoảng '+startAge.toFixed(1)+' tuổi.'};
  }
  function currentDaiVan(dv, input, year){
    var age = year - input.year;
    for (var i=0;i<dv.list.length;i++)
      if (age >= dv.list[i].ageFrom && age < dv.list[i].ageTo) return dv.list[i];
    return null;
  }

  // --- Lưu niên / nguyệt / nhật / thời ---
  function yearPillar(chart, year){
    var idx = mod(year-4,60);
    return Core.pillar(idx%10, idx%12, chart.dayCan);
  }
  function luuNien(chart, an, dv, input, year){
    var p = yearPillar(chart, year);
    var sc = scorePillar(chart, an, p);
    var cur = dv ? currentDaiVan(dv, input, year) : null;
    var bonus = cur ? Math.round((cur.score-50)*0.2) : 0;
    var score = clamp(sc.score + bonus);
    return {year:year, pillar:p, score:score, baseScore:sc.score, daiVanBonus:bonus,
      daiVan:cur, notes:sc.notes, luan:luanVan(p, score)};
  }
  var MONTH_JIE_ORDER = [1,2,3,4,5,6,7,8,9,10,11,0]; // Lập Xuân..Đại Tuyết, Tiểu Hàn cuối
  function luuNguyet(chart, an, year){
    var yp = yearPillar(chart, year);
    var danCan = mod((yp.can%5)*2+2,10);
    var out=[];
    for (var k=0;k<12;k++){
      var jie = Core.JIE[MONTH_JIE_ORDER[k]];
      var jieYear = MONTH_JIE_ORDER[k]===0 ? year+1 : year;
      var at = Core.jieMoment(jieYear, jie);
      var chi = jie[2];
      var can = mod(danCan + mod(chi-2,12), 10);
      var p = Core.pillar(can, chi, chart.dayCan);
      var sc = scorePillar(chart, an, p);
      out.push({jie:jie[0], atUTC:at, pillar:p, score:sc.score, notes:sc.notes,
        luan:luanVan(p, sc.score)});
    }
    var best = out.reduce(function(a,b){ return b.score>a.score?b:a; });
    var worst = out.reduce(function(a,b){ return b.score<a.score?b:a; });
    return {months:out, best:best, worst:worst};
  }
  var HOUR_NAMES = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  var HOUR_RANGES = ['23:00–00:59','01:00–02:59','03:00–04:59','05:00–06:59','07:00–08:59','09:00–10:59',
    '11:00–12:59','13:00–14:59','15:00–16:59','17:00–18:59','19:00–20:59','21:00–22:59'];
  var TT_VIEC = {
    'Tỷ Kiên':'họp nhóm, làm việc cùng bạn bè, thể thao',
    'Kiếp Tài':'tránh cho vay, ký tiền; hợp việc cần quyết đoán nhanh',
    'Thực Thần':'ăn uống, sáng tạo, trình bày ý tưởng, chăm sóc bản thân',
    'Thương Quan':'sáng tạo, thuyết trình; tránh tranh cãi, kiện tụng',
    'Thiên Tài':'giao dịch, đàm phán tiền bạc, gặp khách hàng',
    'Chính Tài':'thu tiền, ký hợp đồng, việc tài chính chắc chắn',
    'Thất Sát':'việc khó cần bản lĩnh; tránh mạo hiểm, đi lại vội',
    'Chính Quan':'gặp cấp trên, việc giấy tờ, thi cử, phỏng vấn',
    'Thiên Ấn':'học tập, nghiên cứu, việc tâm linh, nghỉ ngơi sâu',
    'Chính Ấn':'học hành, đọc sách, gặp người lớn tuổi, xin tư vấn'
  };
  function luuThoi(chart, an, y, m, d){
    var dIdx = Core.dayIndex(y,m,d);
    var dayCan = dIdx%10;
    var out=[];
    for (var h=0;h<12;h++){
      var can = mod((dayCan%5)*2 + h, 10); // Ngũ Thử Độn
      var p = Core.pillar(can, h, chart.dayCan);
      var sc = scorePillar(chart, an, p);
      out.push({chi:h, name:HOUR_NAMES[h], range:HOUR_RANGES[h], pillar:p,
        score:sc.score, notes:sc.notes, viec:TT_VIEC[p.thapThan]});
    }
    var best = out.reduce(function(a,b){ return b.score>a.score?b:a; });
    var worst = out.reduce(function(a,b){ return b.score<a.score?b:a; });
    return {hours:out, best:best, worst:worst};
  }
  function luuNhat(chart, an, y, m, d){
    var idx = Core.dayIndex(y,m,d);
    var p = Core.pillar(idx%10, idx%12, chart.dayCan);
    var sc = scorePillar(chart, an, p);
    var thoi = luuThoi(chart, an, y, m, d);
    var goodHours = thoi.hours.filter(function(h){ return h.score>=62; })
      .sort(function(a,b){ return b.score-a.score; }).slice(0,3);
    return {y:y,m:m,d:d, pillar:p, score:sc.score, notes:sc.notes,
      luan:luanVan(p, sc.score), thoi:thoi, goodHours:goodHours,
      nen: TT_VIEC[p.thapThan],
      tranh: sc.score<45 ? 'Việc lớn, ký kết quan trọng, xuất hành xa nên dời sang ngày điểm cao hơn.'
        : 'Tránh việc trái với thập thần của ngày và giờ điểm thấp trong bảng lưu thời.'};
  }
  // --- Chọn ngày đẹp làm việc lớn ---
  // Quy ước của Bát Tự Phú Toàn: điểm ngày theo lá số + thập thần hợp việc.
  // Không thay trạch nhật (Trực, Sao, cát/hung thần) của lịch vạn niên.
  var ACTIVITIES = [
    {id:'cuoi-hoi', name:'Cưới hỏi, đính hôn', good:['Chính Tài','Chính Quan','Thực Thần','Chính Ấn'], bad:['Kiếp Tài','Thương Quan','Thất Sát'],
     why:'Chính Tài/Chính Quan chủ duyên vợ chồng, Thực Thần chủ phúc lộc, Chính Ấn chủ được gia đình che chở.'},
    {id:'khai-truong', name:'Khai trương, mở cửa hàng', good:['Thực Thần','Thiên Tài','Chính Tài','Thương Quan'], bad:['Kiếp Tài','Thất Sát'],
     why:'Thực Thần sinh tài, Thiên Tài chủ cơ hội tiền bạc, Thương Quan chủ bộc lộ, quảng bá.'},
    {id:'ky-ket', name:'Ký hợp đồng, giao dịch lớn', good:['Chính Quan','Chính Tài','Chính Ấn','Thiên Tài'], bad:['Kiếp Tài','Thương Quan'],
     why:'Chính Quan chủ giấy tờ, uy tín; Chính Tài chủ tiền bạc chắc chắn; tránh Kiếp Tài dễ tranh chấp tiền.'},
    {id:'mua-nha-dat', name:'Mua nhà, mua đất', good:['Chính Ấn','Chính Tài','Thiên Tài'], bad:['Kiếp Tài','Thương Quan'],
     why:'Chính Ấn chủ nhà cửa, đất đai, giấy tờ sở hữu; sao Tài chủ tiền bạc giao dịch.'},
    {id:'dong-tho', name:'Động thổ, xây dựng, sửa nhà lớn', good:['Chính Ấn','Chính Quan','Tỷ Kiên'], bad:['Thất Sát','Kiếp Tài'],
     why:'Chính Ấn chủ nền móng, nhà cửa; Chính Quan chủ quy củ, an toàn; tránh Thất Sát chủ tai nạn, áp lực.'},
    {id:'nhap-trach', name:'Nhập trạch, chuyển nhà, về nhà mới', good:['Chính Ấn','Thực Thần','Chính Tài'], bad:['Thất Sát','Kiếp Tài'],
     why:'Chính Ấn chủ nhà cửa, Thực Thần chủ ăn ở yên ổn, phúc lộc trong nhà.'},
    {id:'xuat-hanh', name:'Xuất hành xa, công tác quan trọng', good:['Thiên Tài','Thực Thần','Tỷ Kiên'], bad:['Thất Sát','Kiếp Tài'],
     why:'Thiên Tài chủ cơ hội bên ngoài, Tỷ Kiên chủ có bạn đồng hành; tránh Thất Sát dễ trắc trở đường đi.'},
    {id:'dau-tu', name:'Đầu tư, góp vốn, cho vay lớn', good:['Thiên Tài','Thực Thần','Chính Tài'], bad:['Kiếp Tài','Tỷ Kiên'],
     why:'Thiên Tài chủ đầu tư, tiền linh hoạt; Kiếp Tài/Tỷ Kiên chủ hao tài vì người khác, tuyệt đối tránh.'},
    {id:'mua-xe', name:'Mua xe, mua tài sản lớn', good:['Thiên Tài','Chính Tài','Thực Thần'], bad:['Kiếp Tài'],
     why:'Sao Tài chủ tài sản, tiền bạc; tránh Kiếp Tài dễ mua hớ, hao tiền.'},
    {id:'thi-phong-van', name:'Thi cử, phỏng vấn, xin việc', good:['Chính Quan','Chính Ấn','Thương Quan'], bad:['Kiếp Tài'],
     why:'Chính Quan chủ công danh, Chính Ấn chủ bằng cấp, Thương Quan chủ bộc lộ năng lực.'},
    {id:'hoc-chung-chi', name:'Học hành, thi chứng chỉ, nhận bằng', good:['Chính Ấn','Thiên Ấn','Thực Thần'], bad:['Kiếp Tài'],
     why:'Sao Ấn chủ học hành, văn bằng; Thực Thần chủ tiếp thu nhẹ nhàng.'},
    {id:'ra-mat', name:'Ra mắt sản phẩm, khởi sự dự án', good:['Thương Quan','Thực Thần','Thiên Tài','Chính Quan'], bad:['Kiếp Tài','Thất Sát'],
     why:'Thương Quan/Thực Thần chủ sáng tạo, trình bày; Thiên Tài chủ thị trường, khách hàng.'},
    {id:'cung-le', name:'Cúng lễ gia tiên, cầu phúc, giỗ chạp', good:['Chính Ấn','Thiên Ấn','Thực Thần'], bad:['Kiếp Tài','Thương Quan'],
     why:'Sao Ấn chủ tổ tiên, che chở, tâm linh; Thực Thần chủ phúc lộc, sum họp.'}
  ];
  function findGoodDays(chart, an, activityId, y, m, d, days, limit){
    var act = ACTIVITIES.filter(function(a){ return a.id===activityId; })[0] || ACTIVITIES[0];
    days = Math.max(1, Math.floor(days||90)); // không giới hạn khoảng tìm
    limit = limit || 10;
    var out=[];
    for (var i=0;i<days;i++){
      var dt = new Date(Date.UTC(y, m-1, d+i));
      var cy=dt.getUTCFullYear(), cm=dt.getUTCMonth()+1, cd=dt.getUTCDate();
      var idx = Core.dayIndex(cy, cm, cd);
      var pillar = Core.pillar(idx%10, idx%12, chart.dayCan);
      var sc = scorePillar(chart, an, pillar);
      var r = {pillar:pillar, score:sc.score, notes:sc.notes};
      var tt = r.pillar.thapThan;
      var xungNgay = r.notes.some(function(n){ return n.indexOf('Lục Xung với trụ Ngày')===0; });
      var fit = r.score;
      var reasons=[];
      if (act.good.indexOf(tt)>=0){ fit += 12; reasons.push('Thập thần '+tt+' hợp việc '+act.name.toLowerCase()); }
      if (act.bad.indexOf(tt)>=0){ fit -= 14; reasons.push('Thập thần '+tt+' không hợp việc này'); }
      if (r.score>=62) reasons.push('Điểm ngày thuận với lá số ('+r.score+'đ)');
      else if (r.score<45) reasons.push('Điểm ngày thấp với lá số ('+r.score+'đ)');
      var warnings = r.notes.filter(function(n){
        return /^(Lục Xung|Tương Hình|Tự Hình|Lục Hại|Lục Phá|Can Xung)/.test(n);
      });
      out.push({y:cy,m:cm,d:cd, dow:(dt.getUTCDay()+6)%7, pillarName:r.pillar.name,
        thapThan:tt, score:r.score, fit:Math.max(0,Math.min(100,fit)),
        reasons:reasons, warnings:warnings, xungNgay:xungNgay,
        bestHour:null});
    }
    var usable = out.filter(function(x){ return !x.xungNgay; });
    // Khoảng ngắn mà ngày nào cũng xung trụ Ngày: không xếp ngày đẹp,
    // tránh mâu thuẫn "đã loại ngày xung" mà vẫn đưa ngày xung lên đầu.
    usable.sort(function(a,b){ return b.fit-a.fit || (a.y-b.y) || (a.m-b.m) || (a.d-b.d); });
    var top = usable.slice(0,limit);
    top.forEach(function(x){ // giờ đẹp chỉ tính cho ngày lọt vào danh sách
      x.bestHour = luuNhat(chart, an, x.y, x.m, x.d).goodHours[0] || null;
    });
    return {activity:act, days:days, results:top, allXung:usable.length===0,
      excludedXung:out.length-usable.length};
  }

  function monthCalendar(chart, an, y, m){
    var days = new Date(Date.UTC(y,m,0)).getUTCDate();
    var out=[];
    for (var d=1;d<=days;d++){
      var r = luuNhat(chart, an, y, m, d);
      out.push({d:d, score:r.score, pillarName:r.pillar.name, thapThan:r.pillar.thapThan});
    }
    return out;
  }


  // --- Luận giải chi tiết bằng ngôn ngữ đời thường ---
  var ELEM_PLAIN = {
    'Mộc': {image:'cây xanh đang vươn lên', trait:'thích phát triển, học điều mới, có xu hướng nâng đỡ người khác',
      excess:'dễ ôm nhiều việc cùng lúc, muốn tiến nhanh, khi đã tin một hướng thì khá cứng đầu',
      lack:'dễ thiếu động lực khởi đầu hoặc ngại thay đổi, cần mục tiêu rõ để bắt nhịp',
      health:'gan, mật, gân cơ và mắt', habit:'đi bộ nơi có cây xanh, học kỹ năng mới, chia mục tiêu lớn thành từng bước nhỏ',
      space:'không gian có ánh sáng tự nhiên, cây xanh, chất liệu gỗ'},
    'Hỏa': {image:'ngọn lửa và ánh sáng', trait:'nhiệt tình, biểu đạt rõ, thích không khí sống động và được ghi nhận',
      excess:'dễ nóng vội, hao sức vì làm quá hăng, cảm xúc lên xuống nhanh, khó nghỉ thật sự',
      lack:'dễ thiếu hứng khởi, ngại thể hiện bản thân, cần môi trường khích lệ để bật lên',
      health:'tim mạch, huyết áp, giấc ngủ và thần kinh', habit:'vận động ban ngày, gặp gỡ người tích cực, giữ giờ ngủ đều',
      space:'không gian sáng, ấm, thoáng, có điểm nhấn màu nóng vừa phải'},
    'Thổ': {image:'mặt đất nâng đỡ mọi vật', trait:'thực tế, bền bỉ, trọng chữ tín, thích sự ổn định và rõ ràng',
      excess:'dễ chậm thay đổi, lo nghĩ nhiều, tích trữ cả việc lẫn cảm xúc, khó buông cái cũ',
      lack:'dễ thiếu cảm giác an toàn, làm việc khó bền nếu nền tảng và kế hoạch chưa chắc',
      health:'hệ tiêu hóa, tỳ vị và cơ bắp', habit:'ăn ngủ đúng giờ, sắp xếp nhà cửa và tiền bạc gọn gàng, làm việc theo lịch cố định',
      space:'không gian gọn, chắc chắn, màu vàng đất, nâu hoặc be'},
    'Kim': {image:'kim loại đã được rèn giũa', trait:'có nguyên tắc, sắc bén, quyết đoán, thích công bằng và kết quả rõ ràng',
      excess:'dễ cứng nhắc, cầu toàn, lời nói thẳng làm người khác khó tiếp nhận, khó thỏa hiệp',
      lack:'dễ khó dứt khoát, ranh giới cá nhân chưa rõ, ngại nói không',
      health:'phổi, đường hô hấp, da và ruột già', habit:'dọn dẹp, lập quy trình rõ ràng, tập hít thở sâu, giữ không khí trong lành',
      space:'không gian sáng, gọn, ít đồ thừa, màu trắng, xám hoặc ánh kim'},
    'Thủy': {image:'dòng nước linh hoạt', trait:'linh hoạt, sâu sắc, giỏi thích ứng, thích tìm hiểu bản chất vấn đề',
      excess:'dễ nghĩ nhiều, dao động, khó chốt quyết định, cảm xúc và kế hoạch thay đổi liên tục',
      lack:'dễ cứng trong cách xử lý, khó thả lỏng, thiếu thời gian nghỉ và suy ngẫm',
      health:'thận, bàng quang, xương khớp và tai', habit:'ngủ đủ, uống nước đều, đọc và nghiên cứu, dành thời gian yên tĩnh gần sông hồ nếu có điều kiện',
      space:'không gian yên tĩnh, mát, màu đen, xanh dương hoặc xanh biển'}
  };
  var CAN_PLAIN = {
    'Giáp':'cây lớn vươn thẳng: thiên về dẫn đầu, rõ hướng, không thích vòng vo',
    'Ất':'dây leo và hoa cỏ: mềm dẻo, khéo léo, biết nương theo hoàn cảnh để đi tiếp',
    'Bính':'mặt trời: rực rỡ, thẳng thắn, thích làm việc công khai và truyền năng lượng',
    'Đinh':'ngọn đèn: ấm áp, tinh tế, bền bỉ trong phạm vi gần, giỏi chăm chút chi tiết',
    'Mậu':'núi và đất cao: vững vàng, bao dung, chịu trách nhiệm tốt nhưng đổi hướng chậm',
    'Kỷ':'đất vườn: chăm chỉ, tỉ mỉ, giỏi nuôi dưỡng và sắp xếp những việc cụ thể',
    'Canh':'kim loại thô và khí giới: mạnh mẽ, quyết liệt, thích xử lý việc khó trực diện',
    'Tân':'trang sức và kim loại tinh luyện: tinh tế, cầu toàn, nhạy với chất lượng và hình ảnh',
    'Nhâm':'sông biển lớn: phóng khoáng, nhiều ý tưởng, thích tự do và tầm nhìn rộng',
    'Quý':'mưa và sương: kín đáo, nhạy cảm, sâu sắc, giỏi quan sát điều người khác bỏ qua'
  };
  var TT_PLAIN = {
    'Tỷ Kiên': {plain:'sức tự lực, bạn bè và người ngang hàng', strong:'tự đứng vững, có tinh thần đồng đội, không dễ bỏ cuộc',
      watch:'dễ cố chấp, cạnh tranh với người thân hoặc bạn bè, khó nhận mình cần giúp đỡ'},
    'Kiếp Tài': {plain:'cạnh tranh, tranh giành và chia sẻ nguồn lực', strong:'quyết đoán, dám tranh cơ hội, phản ứng nhanh khi có biến động',
      watch:'dễ hao tiền vì bạn bè, hùn hạp hoặc quyết định bốc đồng; tiền chung cần giấy tờ rõ'},
    'Thực Thần': {plain:'sáng tạo, hưởng thụ và tạo ra sản phẩm', strong:'có khiếu làm ra sản phẩm, dịch vụ, nội dung; biết tận hưởng và truyền cảm hứng nhẹ nhàng',
      watch:'dễ an nhàn, trì hoãn việc khó, chi tiêu cho ăn uống và sở thích quá tay'},
    'Thương Quan': {plain:'tài năng bộc lộ, phản biện và phá khuôn mẫu', strong:'thông minh, nói và trình bày tốt, giỏi đổi mới, không sợ khác số đông',
      watch:'dễ va chạm cấp trên, quy định và giấy tờ; lời thẳng cần chọn thời điểm'},
    'Thiên Tài': {plain:'cơ hội tiền bạc linh hoạt và thu nhập ngoài dự kiến', strong:'nhạy cơ hội, giỏi giao dịch, kiếm tiền từ nhiều nguồn và quan hệ rộng',
      watch:'thu nhập dễ lên xuống, ham cơ hội nhanh có thể làm rủi ro tăng'},
    'Chính Tài': {plain:'thu nhập ổn định, tiết kiệm và quản lý tiền', strong:'chắc chắn, biết giữ tiền, hợp xây dựng tài sản từng bước',
      watch:'dễ quá thận trọng, bỏ lỡ cơ hội vì sợ rủi ro, tính toán nhiều trong quan hệ'},
    'Thất Sát': {plain:'áp lực, thử thách, quyền lực và việc khó', strong:'bản lĩnh, chịu áp lực, hợp gánh việc khó và xử lý tình huống khẩn',
      watch:'dễ căng thẳng, đối đầu, nóng vội; cần tránh mạo hiểm và xung đột không cần thiết'},
    'Chính Quan': {plain:'kỷ luật, danh tiếng, chức trách và sự công nhận', strong:'đáng tin, có trách nhiệm, hợp môi trường có quy củ và lộ trình thăng tiến',
      watch:'dễ tự ép mình vì hình ảnh, sợ sai, ngại phá lệ khi cần thay đổi'},
    'Thiên Ấn': {plain:'trực giác, học sâu và nghề đặc thù', strong:'giỏi nghiên cứu, cảm nhận nhanh, hợp chuyên môn hẹp hoặc lĩnh vực ít người làm',
      watch:'dễ khép kín, nghĩ khác người, học nhiều nhưng chậm đưa vào thực tế'},
    'Chính Ấn': {plain:'học hành, bằng cấp, sự che chở và người nâng đỡ', strong:'ham học, có nền tảng kiến thức, dễ gặp thầy hoặc người lớn tuổi hỗ trợ',
      watch:'dễ ỷ lại, ngại va chạm thực tế, suy nghĩ nhiều trước khi hành động'}
  };
  var GROUP_PLAIN = {
    tuLuc:{name:'Tự lực và cạnh tranh', members:['Tỷ Kiên','Kiếp Tài'],
      text:'Bạn thường muốn tự quyết và tự làm chủ kết quả. Làm cùng người ngang hàng tốt nếu phân chia quyền lợi thật rõ.'},
    bocLo:{name:'Sáng tạo và bộc lộ', members:['Thực Thần','Thương Quan'],
      text:'Điểm mạnh nằm ở việc tạo ra sản phẩm, ý tưởng hoặc cách làm riêng. Càng được thể hiện năng lực thật, bạn càng dễ có cơ hội.'},
    tai:{name:'Tiền bạc và kết quả thực tế', members:['Thiên Tài','Chính Tài'],
      text:'Bạn nhạy với kết quả cụ thể, tiền bạc và hiệu quả. Cần một hệ thống giữ tiền tốt để cơ hội không đến rồi lại trôi đi.'},
    quan:{name:'Trách nhiệm, vị thế và áp lực', members:['Thất Sát','Chính Quan'],
      text:'Bạn dễ gắn với trách nhiệm, danh tiếng hoặc vị trí phải gánh việc. Thành tựu thường đến khi chịu được kỷ luật và áp lực dài hạn.'},
    an:{name:'Học hành và sự nâng đỡ', members:['Thiên Ấn','Chính Ấn'],
      text:'Kiến thức, bằng cấp, thầy giỏi và môi trường học tập là đòn bẩy quan trọng. Học đúng thứ có thể dùng ngay sẽ hiệu quả hơn học dàn trải.'}
  };

  function thapThanWeights(chart){
    var w = {};
    Object.keys(TT_PLAIN).forEach(function(k){ w[k]=0; });
    ['year','month','day','hour'].forEach(function(k){
      var p = chart.pillars[k]; if (!p) return;
      if (k !== 'day') w[p.thapThan] += (k==='month' ? 1.2 : 1.0);
      var mult = k==='month' ? 1.5 : 1.0;
      var tw = [1.0,0.5,0.3];
      p.tangCan.forEach(function(t,i){ w[t.thapThan] += tw[i]*mult; });
    });
    var total = Object.keys(w).reduce(function(s,k){ return s+w[k]; },0);
    var percent = {};
    Object.keys(w).forEach(function(k){ percent[k] = total ? w[k]/total*100 : 0; });
    return {weights:w, percent:percent, total:total};
  }
  function elemStatus(p){
    if (p >= 30) return 'rất nhiều';
    if (p >= 24) return 'nhiều';
    if (p >= 14) return 'vừa';
    if (p >= 7) return 'ít';
    if (p > 0) return 'rất ít';
    return 'thiếu hẳn theo cách đếm của Bát Tự Phú Toàn';
  }
  function relationText(dayElem, other){
    if (other === dayElem) return 'cùng hành với bạn, dễ đồng cảm nhưng cũng dễ cạnh tranh ngang hàng';
    if (duocSinh(dayElem) === other) return 'sinh cho hành của bạn, thường mang cảm giác được nâng đỡ và nuôi dưỡng';
    if (sinh(dayElem) === other) return 'được hành của bạn sinh ra, bạn thường là người chăm lo, cho đi hoặc gánh phần nhiều hơn';
    if (khac(dayElem) === other) return 'bị hành của bạn khắc, bạn dễ là người chủ động, kiểm soát hoặc đặt ra luật trong quan hệ';
    return 'khắc hành của bạn, quan hệ dễ có áp lực hoặc thử thách, nhưng cũng có thể giúp bạn trưởng thành nếu hai bên biết nhường nhau';
  }
  function levelPlain(level){
    if (level==='vuong') return 'Nội lực của bạn khá mạnh: tự tin, tự quyết, chịu việc tốt. Mặt trái là dễ ôm việc, cố giữ ý mình và khó nhận sự giúp đỡ.';
    if (level==='thien-vuong') return 'Bạn hơi thiên về mạnh: có chính kiến và sức bền, vẫn linh hoạt được nếu không bị dồn ép. Cần học cách chia việc và nghe phản hồi.';
    if (level==='trung-hoa') return 'Bạn ở vùng gần cân bằng: lúc mạnh mẽ, lúc mềm mỏng tùy hoàn cảnh. Đây là lợi thế thích ứng, nhưng cũng dễ dao động khi thiếu mục tiêu rõ.';
    if (level==='thien-nhuoc') return 'Bạn hơi thiên về cần hỗ trợ: làm tốt hơn khi có môi trường, người đồng hành hoặc nền tảng chắc. Đây không phải yếu kém, mà là kiểu sức mạnh cần đúng chỗ dựa.';
    return 'Bạn nhạy với áp lực và môi trường xung quanh: khi được nâng đỡ đúng cách thì phát huy tốt, khi bị dồn ép lâu thì dễ kiệt sức. Xây nền tảng, sức khỏe và người hỗ trợ quan trọng hơn cố gồng một mình.';
  }

  function luanGiaiChiTiet(chart, an, dv, input, currentYear){
    input = input || {};
    currentYear = currentYear || new Date().getFullYear();
    var dayP = chart.pillars.day;
    var dayCanName = dayP.canName;
    var ep = ELEM_PLAIN[an.dayElem];
    var sortedElems = ELEMS.slice().sort(function(a,b){ return an.percent[b]-an.percent[a]; });
    var strongest = sortedElems[0], weakest = sortedElems[sortedElems.length-1];
    var tt = thapThanWeights(chart);
    var topTT = Object.keys(tt.percent).sort(function(a,b){ return tt.percent[b]-tt.percent[a]; })
      .filter(function(k){ return tt.percent[k] > 0; }).slice(0,3);
    var groups = {};
    Object.keys(GROUP_PLAIN).forEach(function(g){
      groups[g] = GROUP_PLAIN[g].members.reduce(function(s,m){ return s+tt.percent[m]; },0);
    });
    var topGroup = Object.keys(groups).sort(function(a,b){ return groups[b]-groups[a]; })[0];
    var exposed = ['year','month','hour'].map(function(k){
      return chart.pillars[k] ? chart.pillars[k].thapThan : null;
    }).filter(Boolean);
    var curDV = dv ? currentDaiVan(dv, input, currentYear) : null;
    var curIdx = curDV && dv ? dv.list.indexOf(curDV) : -1;
    var nextDV = curIdx >= 0 && curIdx+1 < dv.list.length ? dv.list[curIdx+1] : null;
    var ln = luuNien(chart, an, dv, input, currentYear);
    var sections = [];

    var summary = [
      'Bạn là Nhật chủ '+chart.nhatChu+' — hiểu đơn giản, “Nhật chủ” là chính bản thân bạn trong lá số. Hình ảnh gần nhất là '+ep.image+': '+ep.trait+'.',
      'Lá số thiên về hành '+strongest+' ('+an.percent[strongest].toFixed(0)+'%), ít nhất là hành '+weakest+' ('+an.percent[weakest].toFixed(0)+'%). '+an.levelText+' theo cách quy đổi của Bát Tự Phú Toàn.',
      'Điều giúp bạn cân bằng nhất là tăng hành '+an.dung+' (dụng thần), hỗ trợ thêm hành '+an.hy+' (hỷ thần), và không dồn thêm hành kỵ '+an.ky.join(', ')+' khi chúng đang gây lệch.',
      curDV ? 'Chặng 10 năm hiện tại là đại vận '+curDV.pillar.name+' ('+curDV.yearFrom+'–'+curDV.yearTo+', '+curDV.score+'/100 điểm Bát Tự Phú Toàn chấm): thiên về '+TT_PLAIN[curDV.thapThan].plain+'.'
            : 'Hiện bạn chưa vào đại vận đầu tiên hoặc đã ngoài khoảng đại vận Bát Tự Phú Toàn đang liệt kê; phần vận hiện tại ở dưới sẽ nói rõ hơn.',
      'Năm '+currentYear+' '+ln.pillar.name+' đạt '+ln.score+'/100 điểm Bát Tự Phú Toàn chấm ('+band(ln.score).toLowerCase()+'), trọng tâm là '+ln.pillar.thapThan+' — '+TT_PLAIN[ln.pillar.thapThan].plain+'.'
    ];

    sections.push({id:'ban-la-ai', title:'1. Bạn là người thế nào?', paras:[
      'Trong Bát Tự, can của trụ Ngày gọi là Nhật chủ và đại diện cho chính bạn. Của bạn là '+dayCanName+' '+an.dayElem+', tính '+dayP.canYY.toLowerCase()+'. Hình ảnh của can này là '+CAN_PLAIN[dayCanName]+'. '+(dayP.canYY==='Dương'
        ? 'Can dương thường bộc lộ trực tiếp hơn: nghĩ sao dễ nói vậy, hành động rõ ràng.'
        : 'Can âm thường kín đáo và mềm hơn: quan sát trước, xử lý tinh tế, không thích phô trương.'),
      levelPlain(an.level)+' Bát Tự Phú Toàn quy đổi lực hỗ trợ quanh Nhật chủ là '+an.supportRatio.toFixed(0)+'% — con số này chỉ để so mức mạnh yếu tương đối trong lá số của bạn, không phải điểm giỏi hay kém của một con người.',
      (an.dacLenh
        ? 'Bạn sinh vào tháng có khí hỗ trợ Nhật chủ (gọi là đắc lệnh), giống cây gặp đúng mùa: nền ban đầu thuận hơn, dễ bật lên khi có cơ hội.'
        : 'Bạn sinh vào tháng không trực tiếp hỗ trợ Nhật chủ (không đắc lệnh), giống cây trồng trái mùa: vẫn lớn tốt nếu được chăm đúng cách, nhưng môi trường và người hỗ trợ quan trọng hơn.')
      +' Nhật chủ có “gốc” trong '+an.roots+'/'+an.chiCount+' địa chi — hiểu đơn giản là có '+an.roots+' chỗ bám trong lá số; gốc càng nhiều càng khó bị hoàn cảnh làm lung lay. Có '+an.exposed+' can khác lộ ra để hỗ trợ bạn trên bề mặt.'
    ], bullets:[
      'Điểm dễ phát huy: '+ep.trait+'.',
      'Điều cần tự nhắc: '+ep.excess+'.',
      'Môi trường hợp với bạn: '+ep.space+'; thói quen tốt là '+ep.habit+'.'
    ]});

    sections.push({id:'manh-yeu', title:'2. Lá số của bạn mạnh và yếu ở đâu?', paras:[
      'Ngũ hành gồm Mộc, Hỏa, Thổ, Kim, Thủy. Bạn cứ hình dung đây là 5 nhóm tính chất trong một con người. Nếu chia đều, mỗi hành khoảng 20%; cao hơn nhiều là “thừa”, thấp hơn nhiều là “thiếu”. Thừa hay thiếu đều không tự nó tốt hay xấu, quan trọng là có cân bằng với Nhật chủ hay không.',
      'Hành nổi bật nhất của bạn là '+strongest+' ('+an.percent[strongest].toFixed(0)+'%), hành ít nhất là '+weakest+' ('+an.percent[weakest].toFixed(0)+'%). '+(an.percent[weakest]===0
        ? '“Thiếu hẳn” ở đây chỉ có nghĩa là theo cách đếm can và tàng can của Bát Tự Phú Toàn, hành này không xuất hiện; không có nghĩa ngoài đời bạn hoàn toàn không có tính chất đó.'
        : 'Sự chênh lệch này tạo nên nét riêng của lá số, đồng thời là chỗ cần bổ sung bằng môi trường, thói quen và lựa chọn nghề nghiệp.')
    ], bullets:sortedElems.map(function(e){
      var p = an.percent[e], st = elemStatus(p), note;
      if (p >= 24) note = ELEM_PLAIN[e].excess;
      else if (p < 14) note = ELEM_PLAIN[e].lack;
      else note = ELEM_PLAIN[e].trait;
      return e+' '+p.toFixed(0)+'% — '+st+': '+note+'.';
    })});

    var dungWhy;
    if (an.level==='nhuoc' || an.level==='thien-nhuoc')
      dungWhy = 'Vì Nhật chủ đang cần hỗ trợ, Bát Tự Phú Toàn chọn hành '+an.dung+' sinh cho '+an.dayElem+' làm dụng thần. Nói đời thường: bạn cần được “tiếp sức” đúng loại trước khi gánh việc lớn.';
    else if (an.level==='vuong' || an.level==='thien-vuong')
      dungWhy = 'Vì Nhật chủ đang mạnh, Bát Tự Phú Toàn chọn hành '+an.dung+' để bạn dùng sức tạo ra kết quả, thay vì dồn thêm sức vào chính mình. Nói đời thường: có sức thì cần một việc xứng đáng để xả sức thành thành tựu.';
    else
      dungWhy = 'Vì Nhật chủ gần cân bằng, Bát Tự Phú Toàn chọn hành đang ít nhất là '+an.dung+' để bổ khuyết. Nói đời thường: chỗ nào đang hụt thì bổ sung chỗ đó trước.';
    sections.push({id:'can-bang', title:'3. Điều gì giúp bạn cân bằng nhất?', paras:[
      '“Dụng thần” là hành giúp lá số cân bằng nhất theo quy tắc của Bát Tự Phú Toàn; “hỷ thần” là hành hỗ trợ thêm; “kỵ thần” là hành nên giảm bớt khi nó đang gây lệch. '+dungWhy,
      'Kỵ thần không có nghĩa là cấm tuyệt đối một màu, một hướng hay một nghề. Nó chỉ nhắc rằng khi mọi lựa chọn khác ngang nhau, đừng dồn quá nhiều vào hành kỵ; quyết định lớn vẫn phải xét tiền bạc, sức khỏe, pháp lý và hoàn cảnh thật.'
    ], bullets:[
      'Tăng hành '+an.dung+': '+ELEM_PLAIN[an.dung].habit+'; không gian hợp là '+ELEM_PLAIN[an.dung].space+'.',
      'Màu và hướng gợi ý theo dụng thần '+an.dung+': màu '+an.dungInfo.mau+'; hướng '+an.dungInfo.huong+'. Dùng khi chọn quần áo, bàn làm việc, phòng ở nếu các lựa chọn còn lại tương đương.',
      'Hỗ trợ thêm hành '+an.hy+': '+ELEM_PLAIN[an.hy].habit+'.',
      'Kỵ thần cần giảm khi đang nhiều: '+(an.ky.filter(function(e){ return an.percent[e]>=14; }).map(function(e){ return e+' ('+an.percent[e].toFixed(0)+'%): '+ELEM_PLAIN[e].excess; }).join('; ')||'hiện không có hành kỵ nào đang chiếm tỷ lệ cao')+'.'+(an.ky.some(function(e){ return an.percent[e]<14; }) ? ' Hành kỵ đang ít hoặc thiếu ('+an.ky.filter(function(e){ return an.percent[e]<14; }).join(', ')+') thì không cần tránh thêm, chỉ đừng dồn quá mức trong thời gian ngắn.' : ''),
      'Nghề và lĩnh vực hợp hành '+an.dung+': '+an.dungInfo.nghe+'. Đây là gợi ý môi trường, không phải giới hạn nghề nghiệp duy nhất của bạn.'
    ]});

    sections.push({id:'tinh-cach', title:'4. Tính cách và cách bạn làm việc', paras:[
      '“Thập thần” là 10 vai trò quanh Nhật chủ, giống như 10 mặt tính cách và quan hệ trong đời sống: tiền bạc, công việc, học hành, bạn bè, áp lực... Bát Tự Phú Toàn đếm cả can lộ ra ngoài và tàng can ẩn trong địa chi, nên tỷ lệ dưới đây cho biết mặt nào nổi bật hơn.',
      'Nhóm nổi bật nhất của bạn là “'+GROUP_PLAIN[topGroup].name+'” ('+groups[topGroup].toFixed(0)+'% theo trọng số Bát Tự Phú Toàn). '+GROUP_PLAIN[topGroup].text
      +(exposed.length ? ' Điều người ngoài dễ nhìn thấy ở bạn là '+exposed.join(', ')+' — tức '+exposed.map(function(t){ return TT_PLAIN[t].plain; }).join('; ')+'.' : '')
    ], bullets:topTT.map(function(t){
      return t+' ('+tt.percent[t].toFixed(0)+'%) — '+TT_PLAIN[t].plain+'. Mạnh: '+TT_PLAIN[t].strong+'. Cần lưu ý: '+TT_PLAIN[t].watch+'.';
    })});

    var taiPct = groups.tai, bocPct = groups.bocLo, quanPct = groups.quan, anPct = groups.an, tuPct = groups.tuLuc;
    var moneyText = taiPct >= 18
      ? 'Sao tài khá rõ trong lá số: bạn có duyên với cơ hội tiền bạc và kết quả thực tế, nhưng càng rõ càng cần kỷ luật giữ tiền.'
      : (taiPct >= 10 ? 'Sao tài ở mức vừa: tiền bạc đến đều hơn nếu bạn có nghề chắc, quy trình rõ và không đổi hướng liên tục.'
        : 'Sao tài không nổi bật: tiền thường đến gián tiếp qua nghề nghiệp, uy tín, sản phẩm hoặc người hỗ trợ, hơn là cơ hội bất ngờ. Xây thu nhập ổn định quan trọng hơn săn cơ hội nhanh.');
    var taiStyle = tt.percent['Chính Tài'] >= tt.percent['Thiên Tài']
      ? 'Chính Tài nhỉnh hơn Thiên Tài: hợp thu nhập ổn định, tiết kiệm, đầu tư dài hạn, làm chắc từng bước.'
      : 'Thiên Tài nhỉnh hơn Chính Tài: hợp thu nhập linh hoạt, kinh doanh, giao dịch, nhiều nguồn thu; cần quỹ dự phòng vì thu nhập dễ dao động.';
    sections.push({id:'tien-nghe', title:'5. Tiền bạc và sự nghiệp', paras:[
      moneyText+' '+taiStyle,
      (bocPct >= 18 ? 'Nhóm sáng tạo và bộc lộ khá mạnh: bạn kiếm tiền tốt hơn khi tự tạo sản phẩm, dịch vụ, nội dung hoặc cách làm riêng, thay vì chỉ làm theo khuôn có sẵn.'
        : 'Nhóm sáng tạo và bộc lộ không quá nổi: bạn hợp phát huy chuyên môn trong một hệ thống rõ ràng, rồi dần tạo dấu ấn riêng.')
      +' '+(quanPct >= 18 ? 'Nhóm trách nhiệm và vị thế mạnh: bạn dễ được giao việc quan trọng, có cơ hội lên vị trí cao nếu chịu được áp lực và giữ uy tín.'
        : 'Nhóm trách nhiệm và vị thế vừa phải: bạn không nhất thiết phải tranh chức quyền; làm chuyên gia giỏi hoặc tự chủ công việc có thể thoải mái hơn.')
      +' '+(anPct >= 18 ? 'Nhóm học hành và nâng đỡ mạnh: bằng cấp, chứng chỉ, thầy giỏi và kiến thức chuyên sâu là đòn bẩy nghề nghiệp rõ rệt.'
        : 'Nhóm học hành và nâng đỡ không quá nổi: học qua làm thật, người đi trước chỉ việc cụ thể và kinh nghiệm thực tế sẽ hiệu quả hơn lý thuyết dài.')
    ], bullets:[
      'Hướng nghề gợi ý theo dụng thần '+an.dung+': '+an.dungInfo.nghe+'.',
      tuPct >= 22 ? 'Nhóm tự lực và cạnh tranh cao: hợp làm chủ hoặc giữ vai trò quyết định; hùn hạp phải rõ vốn, quyền và cách rút lui ngay từ đầu.'
        : 'Nhóm tự lực và cạnh tranh không quá cao: hợp tác với người bổ sung điểm yếu của bạn thường hiệu quả hơn làm một mình mọi việc.',
      tt.percent['Kiếp Tài'] >= 12 ? 'Kiếp Tài khá rõ: tránh cho vay, bảo lãnh và hùn hạp mập mờ; tiền chung luôn cần giấy tờ.'
        : 'Về tiền chung: vẫn nên rõ ràng giấy tờ, nhưng lá số không cho thấy Kiếp Tài là điểm nóng nhất.',
      'Nguyên tắc tài chính hợp lá số: giữ quỹ dự phòng, tăng thu nhập từ thế mạnh “'+GROUP_PLAIN[topGroup].name.toLowerCase()+'”, và chỉ mạo hiểm bằng phần tiền mất đi vẫn không ảnh hưởng đời sống.'
    ]});

    var spouseElem = dayP.chiElem;
    var spouseMainTT = dayP.tangCan[0].thapThan;
    var relNotes = [];
    [['trụ Năm','year'],['trụ Tháng','month'],['trụ Giờ','hour']].forEach(function(pair){
      var q = chart.pillars[pair[1]]; if (!q) return;
      var rels = chiRelations(dayP.chi, q.chi);
      if (rels.length) relNotes.push(pair[0]+' '+q.chiName+' có '+rels.join(', ')+' với chi ngày '+dayP.chiName);
    });
    var loveStar = input.gender==='nu' ? 'Chính Quan và Thất Sát' : 'Chính Tài và Thiên Tài';
    var lovePct = input.gender==='nu' ? quanPct : taiPct;
    sections.push({id:'tinh-cam', title:'6. Tình cảm và gia đình', paras:[
      'Chi của trụ Ngày gọi là cung phối ngẫu, tượng trưng cho người bạn đời và cách bạn sống trong quan hệ gần gũi. Của bạn là '+dayP.chiName+' hành '+spouseElem+', '+relationText(an.dayElem, spouseElem)+'. Khí chính ẩn trong chi này là '+spouseMainTT+' — '+TT_PLAIN[spouseMainTT].plain+'.',
      (lovePct >= 18 ? 'Sao tình cảm theo cách xem truyền thống ('+loveStar+') khá rõ: cơ hội gặp người hợp hoặc bước tiến tình cảm thường rõ ràng hơn, nhưng vẫn cần chọn người bằng tính cách và trách nhiệm thật.'
        : (lovePct >= 10 ? 'Sao tình cảm theo cách xem truyền thống ('+loveStar+') ở mức vừa: tình cảm bền hơn khi hai người có thời gian, sự ổn định và cam kết rõ ràng.'
          : 'Sao tình cảm theo cách xem truyền thống ('+loveStar+') không nổi bật: bạn có thể đến với quan hệ chậm, chọn kỹ, hoặc đặt công việc và ổn định cá nhân lên trước. Đây không phải dấu hiệu xấu về hôn nhân.'))
      +(relNotes.length ? ' Trong lá số có quan hệ đáng chú ý: '+relNotes.join('; ')+'. Hợp thường là gắn kết, xung/hình/hại/phá thường là va chạm cần nói rõ sớm; không một quan hệ đơn lẻ nào quyết định cả hôn nhân.'
        : ' Chi ngày không hợp xung trực tiếp với các chi còn lại: quan hệ tình cảm ít bị một dấu hiệu đơn lẻ chi phối, cách hai người giao tiếp ngoài đời quan trọng hơn.')
    ], bullets:[
      'Bạn thường cần trong quan hệ: '+ELEM_PLAIN[spouseElem].trait+'.',
      'Điểm cần tránh: '+ELEM_PLAIN[spouseElem].excess+'; khi mệt hoặc căng thẳng, đừng quyết định chuyện tình cảm ngay lúc đó.',
      'Cách giữ quan hệ bền: nói rõ tiền bạc, trách nhiệm gia đình và thời gian cho nhau; đây là phần con người tự quyết, lá số chỉ gợi xu hướng.'
    ]});

    var healthBullets = sortedElems.filter(function(e){ return an.percent[e] >= 28 || an.percent[e] < 10; })
      .map(function(e){
        return an.percent[e] >= 28
          ? e+' nhiều ('+an.percent[e].toFixed(0)+'%): theo quy chiếu truyền thống nên để ý '+ELEM_PLAIN[e].health+'; mặt đời sống là '+ELEM_PLAIN[e].excess+'.'
          : e+' ít ('+an.percent[e].toFixed(0)+'%): theo quy chiếu truyền thống nên chăm sóc '+ELEM_PLAIN[e].health+'; mặt đời sống là '+ELEM_PLAIN[e].lack+'.';
      });
    if (!healthBullets.length) healthBullets.push('Ngũ hành không lệch quá mạnh về một phía; giữ ăn ngủ, vận động và khám định kỳ đều đặn là nền tảng chính.');
    sections.push({id:'suc-khoe', title:'7. Sức khỏe: điểm nên để ý', paras:[
      'Phần này chỉ là gợi ý chăm sóc bản thân theo cách quy chiếu ngũ hành truyền thống, không phải chẩn đoán y khoa và không thay khám bệnh. Có dấu hiệu bất thường thì đi khám thật, đừng chờ vận hạn.'
    ], bullets:healthBullets.concat([
      'Thói quen hợp dụng thần '+an.dung+': '+ELEM_PLAIN[an.dung].habit+'.',
      'Nền tảng chung cho mọi lá số: ngủ đủ, vận động đều, ăn uống điều độ, khám sức khỏe định kỳ và giảm căng thẳng kéo dài.'
    ])});

    var vanParas = [];
    if (curDV) {
      vanParas.push('“Đại vận” là chặng 10 năm, giống thời tiết dài hạn của một giai đoạn đời. Bạn đang đi đại vận '+curDV.pillar.name+' khoảng '+curDV.yearFrom+'–'+curDV.yearTo+' ('+curDV.ageFrom.toFixed(0)+'–'+curDV.ageTo.toFixed(0)+' tuổi), điểm Bát Tự Phú Toàn chấm '+curDV.score+'/100, đánh giá '+band(curDV.score).toLowerCase()+'. Trọng tâm chặng này là '+curDV.thapThan+' — '+TT_PLAIN[curDV.thapThan].plain+'. Mạnh: '+TT_PLAIN[curDV.thapThan].strong+'. Cần lưu ý: '+TT_PLAIN[curDV.thapThan].watch+'.');
      if (nextDV) vanParas.push('Chặng tiếp theo là '+nextDV.pillar.name+' khoảng '+nextDV.yearFrom+'–'+nextDV.yearTo+', điểm Bát Tự Phú Toàn chấm '+nextDV.score+'/100, thiên về '+TT_PLAIN[nextDV.thapThan].plain+'. Biết trước để chuẩn bị kỹ năng, tiền dự phòng và sức khỏe, không phải để lo sợ.');
    } else if (dv && input.year && currentYear - input.year < dv.startAge) {
      vanParas.push('Bạn chưa tới tuổi khởi vận khoảng '+dv.startAge.toFixed(1)+' tuổi; trước đó vận khí theo trụ tháng '+chart.pillars.month.name+' — '+TT_PLAIN[chart.pillars.month.thapThan].plain+'.');
    } else {
      vanParas.push('Tuổi hiện tại nằm ngoài 10 đại vận Bát Tự Phú Toàn đang liệt kê; hãy xem bảng đại vận ở tab Vận hạn để đối chiếu chặng gần nhất.');
    }
    vanParas.push('“Lưu niên” là vận của riêng năm '+currentYear+'. Năm này là '+ln.pillar.name+', điểm Bát Tự Phú Toàn chấm '+ln.score+'/100 ('+band(ln.score).toLowerCase()+'), trọng tâm '+ln.pillar.thapThan+' — '+TT_PLAIN[ln.pillar.thapThan].plain+'. Điểm số là quy ước của Bát Tự Phú Toàn để so năm này với năm khác của chính bạn, không phải phán quyết tốt xấu tuyệt đối.');
    var bestDV = dv ? dv.list.reduce(function(a,b){ return b.score>a.score?b:a; }) : null;
    var worstDV = dv ? dv.list.reduce(function(a,b){ return b.score<a.score?b:a; }) : null;
    sections.push({id:'van-hien-tai', title:'8. Vận hiện tại và chặng sắp tới', paras:vanParas, bullets:[
      'Năm '+currentYear+' — tiền bạc: '+ln.luan.money,
      'Năm '+currentYear+' — công việc: '+ln.luan.work,
      'Năm '+currentYear+' — sức khỏe: '+ln.luan.health,
      'Năm '+currentYear+' — tình cảm: '+ln.luan.love,
      bestDV ? 'Trong 10 đại vận Bát Tự Phú Toàn liệt kê, chặng điểm cao nhất là '+bestDV.pillar.name+' ('+bestDV.yearFrom+'–'+bestDV.yearTo+', '+bestDV.score+'/100)'+(bestDV.yearTo<=currentYear ? ': chặng này đã qua, dùng để đối chiếu lại giai đoạn thuận của mình.' : ': hợp chuẩn bị để bứt phá khi tới chặng đó.') : 'Xem tab Vận hạn để biết các chặng 10 năm.',
      worstDV ? 'Chặng điểm thấp nhất là '+worstDV.pillar.name+' ('+worstDV.yearFrom+'–'+worstDV.yearTo+', '+worstDV.score+'/100)'+(worstDV.yearTo<=currentYear ? ': chặng này đã qua, chỉ dùng để đối chiếu, không còn là điều phải lo.' : ': nên đi chắc, giữ dự phòng và tránh mạo hiểm lớn, không phải chặng “xấu chắc chắn”.') : 'Điểm thấp chỉ là nhắc đi thận trọng hơn.'
    ]});

    var nen = [
      'Tăng hành '+an.dung+' bằng thói quen cụ thể: '+ELEM_PLAIN[an.dung].habit+'.',
      'Phát huy thế mạnh “'+GROUP_PLAIN[topGroup].name+'”: '+GROUP_PLAIN[topGroup].text,
      ln.score >= 62 ? 'Năm '+currentYear+' điểm khá: hợp chủ động tiến việc quan trọng, vẫn kiểm tra giấy tờ và tiền bạc như thường.'
        : (ln.score >= 45 ? 'Năm '+currentYear+' điểm trung bình: hợp làm chắc nền tảng, học thêm và chuẩn bị cho bước lớn sau.'
          : 'Năm '+currentYear+' điểm thấp: ưu tiên giữ sức khỏe, tiền dự phòng và việc chắc chắn; việc mạo hiểm lớn nên cân nhắc kỹ hoặc dời khi có thể.'),
      'Khi chọn màu, hướng, bàn làm việc hoặc phòng ở mà các lựa chọn ngang nhau, ưu tiên gợi ý dụng thần '+an.dung+': màu '+an.dungInfo.mau+'; hướng '+an.dungInfo.huong+'.'
    ];
    var tranh = [
      'Đừng dồn thêm hành kỵ đang nhiều ('+(an.ky.filter(function(e){ return an.percent[e]>=14; }).join(', ')||'hiện không có hành kỵ nào chiếm tỷ lệ cao')+') khi đang thấy mình mất cân bằng; hành kỵ đang ít thì không cần tránh thêm.',
      an.level==='vuong' || an.level==='thien-vuong'
        ? 'Tránh ôm hết việc và cố chấp giữ ý mình; chia việc và nghe phản hồi sớm sẽ đỡ hao sức.'
        : (an.level==='nhuoc' || an.level==='thien-nhuoc'
          ? 'Tránh quyết định lớn lúc kiệt sức hoặc bị dồn ép; tìm người hỗ trợ và xây nền tảng trước.'
          : 'Tránh dao động đổi hướng liên tục; chốt mục tiêu chính rồi mới điều chỉnh cách làm.'),
      tt.percent['Kiếp Tài'] >= 12 ? 'Tránh cho vay, bảo lãnh, hùn hạp mập mờ.'
        : (tt.percent['Thương Quan'] >= 14 ? 'Tránh tranh cãi gay gắt với cấp trên và xem nhẹ giấy tờ, pháp lý.'
          : 'Tránh quyết định tiền bạc và tình cảm chỉ vì một ngày điểm thấp hoặc một câu luận ngắn.'),
      'Không dùng lá số thay cho khám bệnh, tư vấn tài chính, pháp lý hoặc quyết định hôn nhân; lá số chỉ gợi xu hướng để bạn chuẩn bị tốt hơn.'
    ];
    sections.push({id:'tom-lai', title:'9. Tóm lại, bạn nên làm gì?', paras:[
      'Đọc lá số đúng cách là xem xu hướng dài hạn trước: bạn là ai, mạnh yếu ở đâu, chặng 10 năm nào đang đi, rồi mới tới năm, tháng, ngày, giờ. Một ngày điểm thấp không làm hỏng cả năm; một năm điểm cao cũng không tự mang tiền tới nếu không hành động.'
    ], bullets:nen.map(function(t){ return 'Nên: '+t; }).concat(tranh.map(function(t){ return 'Tránh: '+t; }))});

    // --- Luận sâu vào điểm chính của từng mục (không thêm mục lan man) ---
    function sec(id){ return sections.filter(function(x){ return x.id===id; })[0]; }
    var monthChiName = chart.pillars.month.chiName;
    var season = ['Dần','Mão','Thìn'].indexOf(monthChiName)>=0 ? 'mùa xuân (Mộc vượng)'
      : ['Tỵ','Ngọ','Mùi'].indexOf(monthChiName)>=0 ? 'mùa hè (Hỏa vượng)'
      : ['Thân','Dậu','Tuất'].indexOf(monthChiName)>=0 ? 'mùa thu (Kim vượng)'
      : 'mùa đông (Thủy vượng)';
    var pctOf = function(e){ return an.percent[e].toFixed(0)+'%'; };
    // 1. Nạp âm, trường sinh, vai trò từng trụ
    sec('ban-la-ai').paras.push('Nạp âm trụ Ngày của bạn là '+dayP.napAm+' — đây là lớp ý nghĩa phụ người xưa gắn cho cặp Can Chi ngày, chỉ nên đọc như một hình ảnh bổ sung, không quyết định tính cách. Quan trọng hơn là vị trí của Nhật chủ: tại chi Ngày '+dayP.chiName+' Nhật chủ ở trạng thái “'+dayP.truongSinh+'”, tại chi Tháng '+monthChiName+' ở trạng thái “'+chart.pillars.month.truongSinh+'” theo vòng Trường Sinh (12 trạng thái từ sinh ra, lớn lên, cực thịnh rồi suy yếu). Trạng thái càng gần Lâm Quan, Đế Vượng thì Nhật chủ càng có lực tại chỗ đó; gần Bệnh, Tử, Tuyệt thì càng cần chỗ dựa bên ngoài.');
    sec('ban-la-ai').bullets.push('Ba trụ còn lại cho biết bối cảnh từng giai đoạn: trụ Năm '+chart.pillars.year.name+' ('+chart.pillars.year.thapThan+') là gốc gia đình và tuổi trẻ; trụ Tháng '+chart.pillars.month.name+' ('+chart.pillars.month.thapThan+') là môi trường trưởng thành, cha mẹ và nghề nghiệp nền; '+(chart.pillars.hour ? 'trụ Giờ '+chart.pillars.hour.name+' ('+chart.pillars.hour.thapThan+') là con cái, cấp dưới và hậu vận.' : 'trụ Giờ chưa rõ vì thiếu giờ sinh, nên phần con cái và hậu vận chưa luận được.'));
    // 2. Chuỗi sinh khắc quanh Nhật chủ
    sec('manh-yeu').paras.push('Nhìn sâu vào chuỗi sinh khắc quanh Nhật chủ '+an.dayElem+': hành '+duocSinh(an.dayElem)+' sinh cho bạn chiếm '+pctOf(duocSinh(an.dayElem))+' (nguồn tiếp sức, nhóm Ấn); hành '+an.dayElem+' cùng loại chiếm '+pctOf(an.dayElem)+' (sức tự lực, nhóm Tỷ Kiếp); hành '+sinh(an.dayElem)+' do bạn sinh ra chiếm '+pctOf(sinh(an.dayElem))+' (nơi bạn xả sức thành sản phẩm, nhóm Thực Thương); hành '+khac(an.dayElem)+' bạn khắc được chiếm '+pctOf(khac(an.dayElem))+' (tài lộc, nhóm Tài); hành '+biKhac(an.dayElem)+' khắc bạn chiếm '+pctOf(biKhac(an.dayElem))+' (áp lực và kỷ luật, nhóm Quan Sát). Cộng hai phần đầu là lực hỗ trợ '+an.supportRatio.toFixed(0)+'%, ba phần sau là lực bạn phải dùng hoặc chịu. Lá số mạnh yếu nằm ở tỷ lệ này, không nằm ở một hành đơn lẻ.');
    // 3. Dụng thần thuộc nhóm thập thần nào + mùa sinh
    var dungGroup = an.dung===duocSinh(an.dayElem) ? 'nhóm Ấn (học hành, người nâng đỡ, nền tảng kiến thức)'
      : an.dung===an.dayElem ? 'nhóm Tỷ Kiếp (tự lực, bạn bè ngang hàng, thể lực)'
      : an.dung===sinh(an.dayElem) ? 'nhóm Thực Thương (sản phẩm, sáng tạo, nghề tay, nội dung)'
      : an.dung===khac(an.dayElem) ? 'nhóm Tài (tiền bạc, kết quả thực tế, tài sản)'
      : 'nhóm Quan Sát (kỷ luật, chức trách, áp lực có kiểm soát)';
    sec('can-bang').paras.push('Dụng thần '+an.dung+' của bạn thuộc '+dungGroup+'. Nghĩa là cách bổ sung hiệu quả nhất không chỉ là màu sắc hay hướng, mà là đưa '+dungGroup.split(' (')[0].toLowerCase()+' vào đời sống thật: đúng người, đúng việc, đúng thói quen thuộc nhóm đó thì lá số tự cân bằng. Bạn sinh vào '+season+' (tháng '+monthChiName+'); người xưa gọi việc xét nóng lạnh, ẩm khô theo mùa sinh là “điều hậu”. Bát Tự Phú Toàn chưa đưa điều hậu vào chọn dụng thần, nên nếu sinh giữa hè nóng hoặc giữa đông lạnh mà luận giải vẫn chưa khớp cảm nhận, đó là chỗ cần người xem trực tiếp xét thêm.');
    // 4. Mặt ít thể hiện nhất
    var lowTT = Object.keys(tt.percent).sort(function(a,b){ return tt.percent[a]-tt.percent[b]; })[0];
    var lowGroup = Object.keys(groups).sort(function(a,b){ return groups[a]-groups[b]; })[0];
    sec('tinh-cach').bullets.push('Mặt ít thể hiện nhất là '+lowTT+' ('+tt.percent[lowTT].toFixed(0)+'% — '+TT_PLAIN[lowTT].plain+'), thuộc nhóm “'+GROUP_PLAIN[lowGroup].name+'” đang thấp nhất ('+groups[lowGroup].toFixed(0)+'%). Ít không có nghĩa là không có: đó là mặt bạn ít dùng tự nhiên, muốn dùng tốt phải rèn có ý thức hoặc nhờ người bổ sung. Đừng tự ép mình giỏi mọi mặt; lá số mạnh ở đâu thì dồn lực ở đó trước.');
    // 5. Chuỗi kiếm tiền + làm chủ/làm thuê + chặng tài quan
    var chuLam = tuPct + bocPct, lamThue = quanPct + anPct;
    sec('tien-nghe').paras.push('Chuỗi kiếm tiền trong lá số của bạn: nhóm sáng tạo Thực Thương '+bocPct.toFixed(0)+'% sinh cho nhóm Tài '+taiPct.toFixed(0)+'%; nhóm Quan Sát '+quanPct.toFixed(0)+'% sinh cho nhóm Ấn '+anPct.toFixed(0)+'%. '+(bocPct>=15 && taiPct>=12
      ? 'Cả hai mắt xích tạo sản phẩm và thu tiền đều rõ: bạn hợp tự tạo giá trị rồi tự thu kết quả, càng khép kín được vòng sản phẩm → bán hàng → giữ tiền càng tốt.'
      : bocPct>=15 ? 'Mắt xích tạo sản phẩm rõ hơn mắt xích thu tiền: bạn làm ra giá trị tốt nhưng cần người hoặc hệ thống bán hàng, thu tiền và giữ tiền đi kèm.'
      : taiPct>=12 ? 'Mắt xích thu tiền rõ hơn tạo sản phẩm: bạn nhạy cơ hội và kết quả, nên gắn với sản phẩm, nghề hoặc đối tác có sẵn giá trị thật để tránh kiếm tiền ngắn hạn.'
      : 'Cả hai mắt xích đều không quá nổi: tiền đến bền nhất qua nghề nghiệp ổn định, uy tín và tích lũy dài hạn, không nên đặt cược vào cơ hội nhanh.'));
    sec('tien-nghe').bullets.push(chuLam >= lamThue+8
      ? 'Thiên hướng làm chủ rõ hơn làm thuê (tự lực + sáng tạo '+chuLam.toFixed(0)+'% so với trách nhiệm + học hành '+lamThue.toFixed(0)+'%): hợp tự quyết, tự chịu trách nhiệm kết quả; nếu đi làm thuê nên chọn chỗ được tự chủ cao.'
      : lamThue >= chuLam+8
      ? 'Thiên hướng làm trong hệ thống rõ hơn tự mở riêng (trách nhiệm + học hành '+lamThue.toFixed(0)+'% so với tự lực + sáng tạo '+chuLam.toFixed(0)+'%): hợp tổ chức có lộ trình, chuyên môn sâu, thăng tiến theo năng lực và bằng cấp; muốn làm riêng nên chuẩn bị nền tảng và người đồng hành thật chắc.'
      : 'Làm chủ và làm thuê khá cân bằng (tự lực + sáng tạo '+chuLam.toFixed(0)+'%, trách nhiệm + học hành '+lamThue.toFixed(0)+'%): chọn theo hoàn cảnh thật, lá số không ép bạn vào một con đường duy nhất.');
    if (dv) {
      var futureDV = dv.list.filter(function(x){ return x.yearTo > currentYear; });
      var taiDV = futureDV.filter(function(x){ return x.thapThan==='Chính Tài'||x.thapThan==='Thiên Tài'; })[0];
      var quanDV = futureDV.filter(function(x){ return x.thapThan==='Chính Quan'||x.thapThan==='Thất Sát'; })[0];
      if (taiDV) sec('tien-nghe').bullets.push('Chặng đại vận sao tài gần nhất là '+taiDV.pillar.name+' khoảng '+taiDV.yearFrom+'–'+taiDV.yearTo+' ('+taiDV.score+'/100): giai đoạn tiền bạc và kết quả thực tế nổi lên, hợp chuẩn bị sẵn nghề, vốn và hệ thống giữ tiền từ trước.');
      if (quanDV) sec('tien-nghe').bullets.push('Chặng đại vận sao quan gần nhất là '+quanDV.pillar.name+' khoảng '+quanDV.yearFrom+'–'+quanDV.yearTo+' ('+quanDV.score+'/100): giai đoạn trách nhiệm, vị thế và áp lực tăng, hợp xây uy tín, bằng cấp và vị trí trước khi chặng tới.');
    }
    // 6. Năm nay và đại vận hiện tại với cung phối ngẫu
    var yearRel = chiRelations(dayP.chi, ln.pillar.chi);
    sec('tinh-cam').bullets.push('Năm '+currentYear+' chi '+ln.pillar.chiName+(yearRel.length ? ' có '+yearRel.join(', ')+' với chi ngày '+dayP.chiName+': tình cảm và gia đình dễ có biến động hoặc bước ngoặt rõ hơn thường lệ, nên nói rõ sớm, tránh quyết định lúc nóng.' : ' không hợp xung trực tiếp với chi ngày '+dayP.chiName+': tình cảm đi theo nhịp thường, vun đắp đều quan trọng hơn chờ dấu hiệu đặc biệt.'));
    if (curDV) sec('tinh-cam').bullets.push('Đại vận hiện tại '+curDV.pillar.name+' thiên về '+curDV.thapThan+': '+(input.gender==='nu'
      ? (curDV.thapThan==='Chính Quan'||curDV.thapThan==='Thất Sát' ? 'sao chồng theo cách xem truyền thống đang nổi trong chặng này, chuyện quan hệ và trách nhiệm gia đình thường rõ nét hơn.' : 'sao chồng không phải trọng tâm của chặng này; tình cảm bền nhờ ổn định đời sống và chia sẻ trách nhiệm.')
      : (curDV.thapThan==='Chính Tài'||curDV.thapThan==='Thiên Tài' ? 'sao vợ theo cách xem truyền thống đang nổi trong chặng này, chuyện quan hệ, nhà cửa và tiền bạc gia đình thường đi cùng nhau.' : 'sao vợ không phải trọng tâm của chặng này; tình cảm bền nhờ ổn định đời sống và chia sẻ trách nhiệm.')));
    // 7. Áp lực và mùa sinh
    sec('suc-khoe').bullets.push('Nhóm áp lực Quan Sát chiếm '+quanPct.toFixed(0)+'%: '+(quanPct>=20 ? 'bạn dễ tự đặt tiêu chuẩn cao và gánh trách nhiệm lâu, cần lịch nghỉ cố định như một việc bắt buộc, đừng chờ kiệt sức mới nghỉ.' : 'áp lực tự thân không phải điểm nóng nhất; giữ nhịp sinh hoạt đều là đủ nền tảng.'));
    // 8. Ba năm tới + tháng tốt xấu nhất năm nay
    var nextYears = [1,2,3].map(function(k){
      var y = currentYear+k, r = luuNien(chart, an, dv, input, y);
      return y+' '+r.pillar.name+' '+r.score+'/100 ('+r.pillar.thapThan+')';
    });
    sec('van-hien-tai').bullets.push('Ba năm tiếp theo theo điểm Bát Tự Phú Toàn chấm: '+nextYears.join('; ')+'. Dùng để xếp việc lớn vào năm điểm cao hơn khi có thể chọn, không phải để sợ năm điểm thấp.');
    var lgNow = luuNguyet(chart, an, currentYear);
    sec('van-hien-tai').bullets.push('Trong năm '+currentYear+', tháng Can Chi thuận nhất là '+lgNow.best.pillar.name+' ('+lgNow.best.score+'/100, từ tiết '+lgNow.best.jie+'), tháng khó nhất là '+lgNow.worst.pillar.name+' ('+lgNow.worst.score+'/100, từ tiết '+lgNow.worst.jie+'). Việc lớn chọn được thời điểm thì ưu tiên tháng thuận, tháng khó đi chắc và giữ dự phòng.');
    // 9. Ba ưu tiên
    sec('tom-lai').bullets.push('Ba ưu tiên rút ra từ lá số của bạn: một, bổ sung '+dungGroup.split(' (')[0].toLowerCase()+' vì đó là dụng thần '+an.dung+'; hai, dồn lực vào thế mạnh “'+GROUP_PLAIN[topGroup].name+'” thay vì sửa mọi điểm yếu; ba, xếp việc lớn theo chặng đại vận và năm điểm cao, việc mạo hiểm tránh dồn vào năm điểm thấp.');

    var caveats = [
      'Luận giải này được Bát Tự Phú Toàn sinh tự động từ quy tắc ngũ hành, thập thần, dụng thần và điểm số quy ước của Bát Tự Phú Toàn; không phải luận tay riêng của một thầy.',
      'Dụng thần có thể khác nhau giữa các trường phái, nhất là lá số trung hòa hoặc cách đặc biệt. Bát Tự Phú Toàn chưa xét điều hậu theo mùa nóng lạnh, tòng cách và hóa cách.'
    ];
    if (input.unknownHour) caveats.push('Bạn chưa rõ giờ sinh nên Bát Tự Phú Toàn chỉ lập 3 trụ Năm, Tháng, Ngày; luận giải thiếu trụ Giờ và độ tin cậy thấp hơn, nhất là phần tính cách về sau và con cái.');
    if (an.supportRatio >= 75 || an.supportRatio <= 25) caveats.push('Lá số của bạn lệch rất mạnh về một phía, có thể thuộc cách đặc biệt; dụng thần và luận giải tự động có thể không còn đúng, nên tham vấn người có kinh nghiệm xem trực tiếp.');
    caveats.push('Thông tin chỉ mang tính tham khảo. Hãy tham vấn người có kinh nghiệm trước khi làm việc lớn.');

    return {summary:summary, sections:sections, nen:nen, tranh:tranh,
      topThapThan:topTT, thapThanPercent:tt.percent, groups:groups,
      glossary:[
        ['Nhật chủ','Can của trụ Ngày, đại diện chính bản thân bạn.'],
        ['Tứ trụ / Bát Tự','4 cặp Can Chi của Năm, Tháng, Ngày, Giờ sinh, tổng cộng 8 chữ.'],
        ['Ngũ hành','Mộc, Hỏa, Thổ, Kim, Thủy: 5 nhóm tính chất sinh và khắc lẫn nhau.'],
        ['Dụng thần','Hành giúp lá số cân bằng nhất theo quy tắc của Bát Tự Phú Toàn.'],
        ['Hỷ thần / Kỵ thần','Hành hỗ trợ thêm cho dụng thần / hành nên giảm bớt khi gây lệch.'],
        ['Thập thần','10 vai trò quanh Nhật chủ như tiền bạc, công việc, học hành, bạn bè, áp lực.'],
        ['Đại vận','Chặng vận 10 năm, xem xu hướng dài hạn.'],
        ['Lưu niên, lưu nguyệt, lưu nhật, lưu thời','Vận theo năm, tháng, ngày và khung giờ đang xem.']
      ], caveats:caveats};
  }


  // --- Hóa giải kỳ vận khó (điểm < 38): cách đi qua, không bán vật phẩm ---
  var HOA_GIAI_TT = {
    'Tỷ Kiên':'Kỳ này dễ cố chấp và cạnh tranh ngang hàng. Hóa giải bằng cách chia việc rõ ràng, nghe một người tin cậy trước khi chốt, tránh tranh thắng thua với bạn bè và người thân.',
    'Kiếp Tài':'Kỳ này dễ hao tiền vì người khác, hùn hạp và quyết định bốc đồng. Hóa giải bằng cách giữ tiền chặt, không cho vay, không bảo lãnh, tiền chung phải có giấy tờ, mua sắm lớn chờ qua một đêm rồi quyết.',
    'Thực Thần':'Kỳ này dễ an nhàn, trì hoãn và chi tiêu hưởng thụ quá tay. Hóa giải bằng lịch việc cố định, làm việc khó trước, đặt giới hạn chi tiêu ăn uống và sở thích.',
    'Thương Quan':'Kỳ này dễ va chạm cấp trên, quy định và giấy tờ. Hóa giải bằng cách nói chậm lại, viết ra trước khi gửi, kiểm tra kỹ hợp đồng và pháp lý, tránh cãi thắng bằng lời.',
    'Thiên Tài':'Kỳ này cơ hội tiền bạc đến nhanh nhưng rủi ro cũng nhanh. Hóa giải bằng cách chỉ mạo hiểm phần tiền mất đi vẫn không sao, giữ quỹ dự phòng riêng, không vay để đầu tư.',
    'Chính Tài':'Kỳ này tiền bạc và trách nhiệm gia đình nặng hơn thường lệ. Hóa giải bằng ngân sách rõ ràng, ưu tiên thu nhập ổn định, hoãn mua tài sản lớn nếu phải vay nhiều.',
    'Thất Sát':'Kỳ này áp lực, thử thách và đối đầu tăng. Hóa giải bằng cách giảm việc mạo hiểm, đi lại cẩn thận, ngủ đủ, tránh xung đột không cần thiết và chia việc khó thành từng bước nhỏ.',
    'Chính Quan':'Kỳ này kỷ luật, danh tiếng và trách nhiệm đè nặng. Hóa giải bằng cách làm đúng quy trình, giữ giấy tờ sạch, đừng tự ép mình hoàn hảo, xin hỗ trợ sớm khi quá tải.',
    'Thiên Ấn':'Kỳ này dễ khép kín, nghĩ nhiều, học mà chậm dùng. Hóa giải bằng cách đưa kiến thức vào việc thật nhỏ, gặp người cùng chuyên môn, giữ giờ ngủ và vận động đều.',
    'Chính Ấn':'Kỳ này dễ ỷ lại, ngại va chạm và suy nghĩ quá lâu. Hóa giải bằng cách đặt hạn quyết định rõ ràng, làm bước đầu tiên nhỏ ngay, nhờ người có kinh nghiệm kiểm tra thay vì tự lo một mình.'
  };
  function hoaGiai(chart, an, thapThan, score, label){
    var tt = TT_PLAIN[thapThan] || TT_PLAIN['Tỷ Kiên'];
    return {
      title:'Hóa giải '+(label||'kỳ vận khó')+' ('+score+'/100, '+thapThan+')',
      paras:[
        '“Khó, cần thận trọng” nghĩa là kỳ này điểm Bát Tự Phú Toàn chấm dưới 38/100: khí của kỳ vận không hợp lá số của bạn, việc thường tốn sức hơn và dễ phát sinh va chạm. Hóa giải trong Bát Tự Phú Toàn không phải mua vật phẩm đắt tiền, mà là giảm đúng chỗ đang gây lệch và tăng hành giúp cân bằng.',
        'Trọng tâm kỳ này là '+thapThan+' — '+tt.plain+'. Điểm cần lưu ý: '+tt.watch+'.'
      ],
      nen:[
        HOA_GIAI_TT[thapThan] || HOA_GIAI_TT['Tỷ Kiên'],
        'Tăng dụng thần '+an.dung+': '+ELEM_PLAIN[an.dung].habit+'; không gian hợp là '+ELEM_PLAIN[an.dung].space+'.',
        'Khi chọn màu, hướng, bàn làm việc hoặc phòng ở mà các lựa chọn ngang nhau, ưu tiên màu '+an.dungInfo.mau+', hướng '+an.dungInfo.huong+' theo dụng thần '+an.dung+'.',
        'Giữ nền tảng: ngủ đủ, ăn uống điều độ, quỹ dự phòng tiền mặt, giấy tờ rõ ràng. Đây là phần hóa giải chắc nhất trong mọi kỳ vận khó.'
      ],
      tranh:[
        'Tránh quyết định lớn lúc mệt, nóng giận hoặc bị dồn ép; việc dời được thì dời sang kỳ điểm cao hơn, việc không dời được thì làm chắc từng bước.',
        'Không dồn thêm hành kỵ đang nhiều ('+(an.ky.filter(function(e){ return an.percent[e]>=14; }).join(', ')||'hiện không có hành kỵ nào chiếm tỷ lệ cao')+'); hành kỵ đang ít thì không cần tránh thêm.',
        'Không mua vật phẩm “hóa giải” đắt tiền chỉ vì một kỳ điểm thấp; nếu mua, chỉ mua thứ bạn thật sự dùng và trong khả năng tài chính.'
      ]
    };
  }

  // --- So sánh hai lá số ---
  function compare(chartA, anA, chartB, anB){
    var notes=[];
    var aDay=chartA.pillars.day, bDay=chartB.pillars.day;
    var rels = chiRelations(aDay.chi, bDay.chi);
    notes.push('Chi ngày '+aDay.chiName+' và '+bDay.chiName+': '+(rels.length?rels.join(', '):'không hợp xung trực tiếp')+'.');
    var aElem=anA.dayElem, bElem=anB.dayElem;
    if (aElem===bElem) notes.push('Nhật chủ cùng hành '+aElem+': dễ đồng cảm, cũng dễ cạnh tranh ngang hàng.');
    else if (sinh(aElem)===bElem) notes.push('Nhật chủ A ('+aElem+') sinh cho B ('+bElem+'): A thường là người nâng đỡ, cho đi nhiều hơn.');
    else if (sinh(bElem)===aElem) notes.push('Nhật chủ B ('+bElem+') sinh cho A ('+aElem+'): B thường là người nâng đỡ A.');
    else if (khac(aElem)===bElem) notes.push('Nhật chủ A ('+aElem+') khắc B ('+bElem+'): A dễ lấn át, cần nhường nhịn có ý thức.');
    else if (khac(bElem)===aElem) notes.push('Nhật chủ B ('+bElem+') khắc A ('+aElem+'): B dễ lấn át A.');
    var aDungInB = anB.percent[anA.dung], bDungInA = anA.percent[anB.dung];
    notes.push('Dụng thần của A là '+anA.dung+', trong lá số B hành này chiếm '+aDungInB.toFixed(0)+'% — '+(aDungInB>=20?'B bổ trợ tốt cho A.':'B bổ trợ ít cho A.'));
    notes.push('Dụng thần của B là '+anB.dung+', trong lá số A hành này chiếm '+bDungInA.toFixed(0)+'% — '+(bDungInA>=20?'A bổ trợ tốt cho B.':'A bổ trợ ít cho B.'));
    var score=50;
    if (rels.indexOf('Lục Hợp')>=0) score+=15;
    if (rels.indexOf('Tam Hợp')>=0) score+=10;
    if (rels.indexOf('Lục Xung')>=0) score-=18;
    if (rels.indexOf('Lục Hại')>=0) score-=8;
    if (rels.indexOf('Tương Hình')>=0) score-=8;
    if (aDungInB>=20) score+=7;
    if (bDungInA>=20) score+=7;
    if (sinh(aElem)===bElem || sinh(bElem)===aElem) score+=6;
    return {score:clamp(score), notes:notes};
  }

  var api = {ELEMS:ELEMS, ELEM_INFO:ELEM_INFO, TT_MEANING:TT_MEANING, TT_VIEC:TT_VIEC,
    elementWeights:elementWeights, analyze:analyze, chiRelations:chiRelations,
    canRelations:canRelations, scorePillar:scorePillar, band:band, luanVan:luanVan,
    daiVan:daiVan, currentDaiVan:currentDaiVan, yearPillar:yearPillar,
    luuNien:luuNien, luuNguyet:luuNguyet, luuNhat:luuNhat, luuThoi:luuThoi,
    monthCalendar:monthCalendar, ACTIVITIES:ACTIVITIES, findGoodDays:findGoodDays,
    compare:compare, luanGiaiChiTiet:luanGiaiChiTiet, hoaGiai:hoaGiai,
    thapThanWeights:thapThanWeights, ELEM_PLAIN:ELEM_PLAIN, TT_PLAIN:TT_PLAIN,
    sinh:sinh, khac:khac,
    duocSinh:duocSinh, biKhac:biKhac, clamp:clamp, HOUR_RANGES:HOUR_RANGES};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.BatTuAnalysis = api;
})(typeof window !== 'undefined' ? window : globalThis);

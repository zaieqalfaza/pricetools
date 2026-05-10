var iHPP=document.getElementById('inputHPP'),
    iPft=document.getElementById('inputProfit'),
    fS=document.getElementById('feeShopee'),
    fT=document.getElementById('feeTokped'),
    fK=document.getElementById('feeTiktok'),
    fL=document.getElementById('feeLazada'),
    fvS=document.getElementById('fvShopee'),
    fvT=document.getElementById('fvTokped'),
    fvK=document.getElementById('fvTiktok'),
    fvL=document.getElementById('fvLazada'),
    tC=document.getElementById('toastC'),
    btnH=document.getElementById('btnHitung'),
    lastBest=null;

function fmtR(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function prsR(s){var c=s.replace(/\./g,'').replace(/[^0-9]/g,''),n=parseInt(c,10);return isNaN(n)?0:n}
function fmtInp(e){var r=e.target.value.replace(/\./g,'').replace(/[^0-9]/g,'');e.target.value=r===''?'':fmtR(parseInt(r,10))}
iHPP.addEventListener('input',fmtInp);
iPft.addEventListener('input',fmtInp);

fS.addEventListener('input',function(){fvS.textContent=fS.value+'%'});
fT.addEventListener('input',function(){fvT.textContent=fT.value+'%'});
fK.addEventListener('input',function(){fvK.textContent=fK.value+'%'});
fL.addEventListener('input',function(){fvL.textContent=fL.value+'%'});

function toast(m,ic,cl){
    var t=document.createElement('div');t.className='toast';
    t.innerHTML='<svg class="ico" style="width:.9rem;height:.9rem;color:'+cl+'"><use href="#i-'+ic+'"/></svg> '+m;
    tC.appendChild(t);
    setTimeout(function(){t.classList.add('out');setTimeout(function(){t.remove()},250)},2500);
}

function ico(n,s){return'<svg class="ico" style="width:'+(s||'.85rem')+';height:'+(s||'.85rem')+'"><use href="#i-'+n+'"/></svg>'}

var MK=[
    {k:'Shopee',l:'Shopee',fi:'feeShopee',c:'shopee',cc:'var(--shopee)'},
    {k:'Tokped',l:'Tokopedia',fi:'feeTokped',c:'tokped',cc:'var(--tokped)'},
    {k:'Tiktok',l:'TikTok Shop',fi:'feeTiktok',c:'tiktok',cc:'var(--tiktok)'},
    {k:'Lazada',l:'Lazada',fi:'feeLazada',c:'lazada',cc:'var(--lazada)'}
];

function hitungHPP(hpp,pft,feePct){
    var fd=feePct/100;
    if(fd>=1)return{hj:Infinity,pt:Infinity,ok:false};
    var hj=(hpp+pft)/(1-fd),pt=hj*fd;
    return{hj:Math.round(hj),pt:Math.round(pt),ok:true};
}

function calc(){
    var hpp=prsR(iHPP.value),pft=prsR(iPft.value);
    if(hpp<=0){resetAll();return false}

    var res=MK.map(function(m){
        var fp=parseInt(document.getElementById(m.fi).value,10),
            c=hitungHPP(hpp,pft,fp);
        return{k:m.k,l:m.l,c:m.c,cc:m.cc,fp:fp,hj:c.hj,pt:c.pt,ok:c.ok};
    });

    res.forEach(function(r){if(!r.ok)toast('Fee '+r.l+' '+r.fp+'% terlalu tinggi!','excl','var(--danger)')});
    res.forEach(function(r){updateCard(r,hpp,pft)});

    var valid=res.filter(function(r){return r.ok}),
        bestK=null;
    if(valid.length>0){valid.sort(function(a,b){return a.hj-b.hj});bestK=valid[0].k;lastBest=valid[0]}

    MK.forEach(function(m){
        var b=document.getElementById('badge'+m.k);
        if(m.k===bestK)b.classList.add('show');else b.classList.remove('show');
    });

    updateReco(res,valid,hpp,pft);

    var vp=valid.map(function(r){return r.hj}),
        mx=vp.length>0?Math.max.apply(null,vp):1;
    res.forEach(function(r){
        var p=r.ok?(r.hj/mx)*100:0;
        document.getElementById('cB'+r.k).style.height=Math.max(p,3)+'%';
        document.getElementById('cA'+r.k).textContent=r.ok?'Rp '+fmtR(r.hj):'---';
    });

    return valid.length>0;
}

function updateCard(r,hpp,pft){
    document.getElementById('tag'+r.k).textContent='Fee '+r.fp+'%';
    var pe=document.getElementById('price'+r.k);
    if(!r.ok){pe.innerHTML='<span class="prp">Rp</span> ---'}
    else{pe.innerHTML='<span class="prp">Rp</span> '+fmtR(r.hj)}

    var be=document.getElementById('brk'+r.k);
    if(!r.ok){
        be.innerHTML='<div class="bd-item"><span class="bl">HPP</span><span class="bv">Rp '+fmtR(hpp)+'</span></div><div class="bd-item profit"><span class="bl">Profit</span><span class="bv">Rp '+fmtR(pft)+'</span></div><div class="bd-item fee"><span class="bl">Potongan</span><span class="bv" style="color:var(--danger)">Error</span></div>';
    }else{
        be.innerHTML='<div class="bd-item"><span class="bl">HPP</span><span class="bv">Rp '+fmtR(hpp)+'</span></div><div class="bd-item profit"><span class="bl">Profit Bersih</span><span class="bv">Rp '+fmtR(pft)+'</span></div><div class="bd-item fee"><span class="bl">Potongan '+r.fp+'%</span><span class="bv">-Rp '+fmtR(r.pt)+'</span></div>';
    }

    if(r.ok&&r.hj>0){
        document.getElementById('bH'+r.k).style.width=(hpp/r.hj*100)+'%';
        document.getElementById('bP'+r.k).style.width=(pft/r.hj*100)+'%';
        document.getElementById('bF'+r.k).style.width=(r.pt/r.hj*100)+'%';
    }else{
        document.getElementById('bH'+r.k).style.width='0%';
        document.getElementById('bP'+r.k).style.width='0%';
        document.getElementById('bF'+r.k).style.width='0%';
    }
}

function updateReco(all,valid,hpp,pft){
    var rTT=document.getElementById('recoTT'),
        rB=document.getElementById('recoBest'),
        rBS=document.getElementById('recoBestS'),
        rSv=document.getElementById('recoSave'),
        rSvS=document.getElementById('recoSaveS'),
        rM=document.getElementById('recoMargin'),
        rMS=document.getElementById('recoMarginS'),
        rD=document.getElementById('recoDet'),
        rIB=document.getElementById('recoIB');

    if(valid.length===0){
        rTT.textContent='Tidak Dapat Menganalisis';
        rB.textContent='-';rBS.textContent='Semua fee terlalu tinggi';
        rSv.textContent='-';rSvS.textContent='-';
        rM.textContent='-';rMS.textContent='-';
        rD.innerHTML=ico('warn','0.85rem')+' Semua persentase fee mencapai 100% atau lebih. Turunkan agar perhitungan valid.';
        resetRank();return;
    }

    var sorted=valid.slice().sort(function(a,b){return a.hj-b.hj}),
        best=sorted[0],worst=sorted[sorted.length-1],
        diff=worst.hj-best.hj,
        margin=hpp>0?((pft/hpp)*100).toFixed(1):'0';

    if(diff===0){
        rTT.textContent='Semua Harga Sama';
        rB.textContent=best.l;rBS.textContent='Harga jual identik di semua marketplace';
        rSv.textContent='Rp 0';rSvS.textContent='Tidak ada selisih';
    }else{
        rTT.textContent=best.l+' Direkomendasikan';
        rB.textContent=best.l;rBS.textContent='Fee '+best.fp+'% — harga terendah';
        rSv.textContent='Rp '+fmtR(diff);rSvS.textContent='Lebih murah dari '+worst.l;
    }
    rM.textContent=margin+'%';rMS.textContent='Rp '+fmtR(pft)+' dari HPP Rp '+fmtR(hpp);

    var cm={shopee:'var(--shopee)',tokped:'var(--tokped)',tiktok:'var(--tiktok)',lazada:'var(--lazada)'},
        bm={shopee:'var(--shopee-dim)',tokped:'var(--tokped-dim)',tiktok:'var(--tiktok-dim)',lazada:'var(--lazada-dim)'};
    rIB.style.background=bm[best.c];rIB.style.color=cm[best.c];

    var mx=sorted.length>0?sorted[sorted.length-1].hj:1,
        fo=all.filter(function(a){return!a.ok}),
        fin=sorted.concat(fo),
        rc=['g','s','b','g'],html='';
    fin.forEach(function(r,i){
        var p=r.ok&&mx>0?(r.hj/mx)*100:0,
            nc=r.ok?cm[r.c]:'var(--fg-muted)',
            pt=r.ok?'Rp '+fmtR(r.hj):'Error',
            bc=r.ok?cm[r.c]:'var(--danger)';
        html+='<div class="rank-row"'+(r.ok?'':' style="opacity:.4"')+'><span class="rank-n '+rc[i]+'">'+(i+1)+'</span><span class="rank-nm" style="color:'+nc+'">'+r.l+'</span><div class="rank-bt"><div class="rank-bf" style="width:'+Math.max(p,2)+'%;background:'+bc+'"></div></div><span class="rank-pr" style="color:'+nc+'">'+pt+'</span></div>';
    });
    document.getElementById('rankC').innerHTML=html;

    var d=ico('bulb','0.85rem')+' ';
    if(diff===0){
        d+='<strong>'+best.l+'</strong> menghasilkan harga jual <strong>Rp '+fmtR(best.hj)+'</strong>, identik di semua marketplace. Pilih berdasarkan volume pembeli atau campaign aktif.';
    }else{
        d+='<strong>'+best.l+'</strong> dengan fee <strong>'+best.fp+'%</strong> menghasilkan harga jual <strong>Rp '+fmtR(best.hj)+'</strong> (terendah). ';
        d+='Dibanding '+worst.l+' (Rp '+fmtR(worst.hj)+', fee '+worst.fp+'%), Anda menawarkan harga <strong>Rp '+fmtR(diff)+' lebih murah</strong> dengan profit tetap Rp '+fmtR(pft)+'. ';
        d+='Urutan: '+sorted.map(function(s){return'<strong>'+s.l+'</strong> Rp '+fmtR(s.hj)}).join(' &gt; ')+'.';
    }
    var grp={};
    valid.forEach(function(r){if(!grp[r.fp])grp[r.fp]=[];grp[r.fp].push(r.l)});
    Object.keys(grp).forEach(function(f){if(grp[f].length>1)d+=' <br>'+ico('eq','0.7rem')+' '+grp[f].join(' & ')+' punya fee sama ('+f+'%), harga jual identik.'});
    rD.innerHTML=d;
}

function resetRank(){
    document.getElementById('rankC').innerHTML='<div class="rank-row" style="opacity:.4"><span class="rank-n g">1</span><span class="rank-nm">-</span><div class="rank-bt"><div class="rank-bf" style="width:0%"></div></div><span class="rank-pr">-</span></div><div class="rank-row" style="opacity:.4"><span class="rank-n s">2</span><span class="rank-nm">-</span><div class="rank-bt"><div class="rank-bf" style="width:0%"></div></div><span class="rank-pr">-</span></div><div class="rank-row" style="opacity:.4"><span class="rank-n b">3</span><span class="rank-nm">-</span><div class="rank-bt"><div class="rank-bf" style="width:0%"></div></div><span class="rank-pr">-</span></div><div class="rank-row" style="opacity:.4"><span class="rank-n g">4</span><span class="rank-nm">-</span><div class="rank-bt"><div class="rank-bf" style="width:0%"></div></div><span class="rank-pr">-</span></div>';
}

function resetAll(){
    MK.forEach(function(m){
        document.getElementById('price'+m.k).innerHTML='<span class="prp">Rp</span> ---';
        document.getElementById('brk'+m.k).innerHTML='<div class="bd-item"><span class="bl">HPP</span><span class="bv">-</span></div><div class="bd-item profit"><span class="bl">Profit</span><span class="bv">-</span></div><div class="bd-item fee"><span class="bl">Potongan</span><span class="bv">-</span></div>';
        document.getElementById('bH'+m.k).style.width='0%';
        document.getElementById('bP'+m.k).style.width='0%';
        document.getElementById('bF'+m.k).style.width='0%';
        document.getElementById('badge'+m.k).classList.remove('show');
        document.getElementById('cB'+m.k).style.height='0%';
        document.getElementById('cA'+m.k).textContent='-';
    });
    document.getElementById('recoTT').textContent='Masukkan HPP';
    document.getElementById('recoBest').textContent='-';
    document.getElementById('recoBestS').textContent='Harga jual paling kompetitif';
    document.getElementById('recoSave').textContent='-';
    document.getElementById('recoSaveS').textContent='-';
    document.getElementById('recoMargin').textContent='-';
    document.getElementById('recoMarginS').textContent='-';
    document.getElementById('recoDet').innerHTML=ico('bulb','0.85rem')+' Masukkan nilai HPP yang valid untuk melihat rekomendasi.';
    resetRank();
}

function hideResults(){
    var secs=[document.getElementById('hasilSection'),document.getElementById('recoSection'),document.getElementById('chartSection'),document.getElementById('exportSection')];
    secs.forEach(function(s){s.classList.remove('show');s.style.display='none'});
}

function revealResults(){
    var secs=[
        document.getElementById('hasilSection'),
        document.getElementById('recoSection'),
        document.getElementById('chartSection'),
        document.getElementById('exportSection')
    ];
    secs.forEach(function(sec,i){
        setTimeout(function(){
            sec.style.display='';
            sec.offsetHeight;
            sec.classList.add('show');
        },i*200);
    });
}

function updateStatusCard(){
    document.getElementById('statusReady').style.display='none';
    var done=document.getElementById('statusDone');
    done.style.display='';

    var nama=document.getElementById('inputNama').value.trim();
    var summary='';
    if(nama)summary+='<strong>'+nama+'</strong><br><br>';
    summary+='HPP Rp '+fmtR(prsR(iHPP.value))+' + Profit Rp '+fmtR(prsR(iPft.value));
    document.getElementById('statusSummary').innerHTML=summary;

    var hl='';
    if(lastBest){
        hl='<span style="color:'+lastBest.cc+'">'+lastBest.l+'</span> — Rp '+fmtR(lastBest.hj);
        hl+='<br><span style="font-size:.78rem;opacity:.7">Harga terendah, profit tetap aman</span>';
    }
    document.getElementById('statusHighlight').innerHTML=hl;
}

btnH.addEventListener('click',function(){
    if(!currentUser){showAuthModal();toast('Silakan login atau daftar terlebih dahulu','lock','var(--warning)');return}
    var hpp=prsR(iHPP.value);

    if(hpp<=0){
        toast('Masukkan Total HPP yang valid','excl','var(--danger)');
        iHPP.focus();
        return;
    }

    btnH.classList.add('loading');
    hideResults();

    setTimeout(function(){
        var ok=calc();
        btnH.classList.remove('loading');

        if(ok){
            updateStatusCard();
            revealResults();
            toast('Harga jual berhasil dihitung','chk','var(--accent)');
            saveCalculation();
        }else{
            toast('Tidak ada marketplace yang valid dihitung','excl','var(--danger)');
        }
    },700);
});

function onResize(){
    document.getElementById('inpGrid').style.gridTemplateColumns=window.innerWidth<768?'1fr':'1fr 1fr';
}
window.addEventListener('resize',onResize);onResize();

/* ========== HPP CALCULATOR ========== */
var bahanCtr=0,kemasanCtr=0,lastHPPValue=0;

function addBahan(nm,pr,qt){
    bahanCtr++;
    var id=bahanCtr,list=document.getElementById('bahanList'),
        row=document.createElement('div');
    row.className='bahan-row';row.id='bahan-'+id;
    row.innerHTML=
        '<input type="text" class="bh-inp bh-nm" placeholder="Nama bahan" value="'+(nm||'')+'">'+
        '<div class="bh-pfx-wrap"><input type="text" class="bh-inp num bh-pr" placeholder="0" inputmode="numeric" value="'+(pr||'')+'"></div>'+
        '<input type="text" class="bh-inp num bh-qt" placeholder="0" inputmode="numeric" value="'+(qt||'')+'">'+
        '<div class="bh-tot" id="bhTot-'+id+'">Rp 0</div>'+
        '<button class="bh-rm" data-type="bahan" data-id="'+id+'" type="button">&times;</button>';
    list.appendChild(row);
}

function removeBahan(id){
    var el=document.getElementById('bahan-'+id);
    if(el)el.remove();
    if(document.getElementById('hppResults').classList.contains('show'))calcHPPResults();
}

function calcBahanSub(id){
    var row=document.getElementById('bahan-'+id);
    if(!row)return;
    var prEl=row.querySelector('.bh-pr'),qtEl=row.querySelector('.bh-qt'),
        rawP=prEl.value.replace(/\./g,'').replace(/[^0-9]/g,''),
        rawQ=qtEl.value.replace(/\./g,'').replace(/[^0-9]/g,'');
    prEl.value=rawP===''?'':fmtR(parseInt(rawP,10));
    qtEl.value=rawQ===''?'':fmtR(parseInt(rawQ,10));
    var sub=prsR(prEl.value)*prsR(qtEl.value);
    document.getElementById('bhTot-'+id).textContent='Rp '+fmtR(sub);
}

function addKemasan(nm,pr){
    kemasanCtr++;
    var id=kemasanCtr,list=document.getElementById('kemasanList'),
        row=document.createElement('div');
    row.className='kem-row';row.id='kem-'+id;
    row.innerHTML=
        '<input type="text" class="bh-inp kem-nm" placeholder="Nama item" value="'+(nm||'')+'">'+
        '<div class="bh-pfx-wrap"><input type="text" class="bh-inp num kem-pr" placeholder="0" inputmode="numeric" value="'+(pr||'')+'"></div>'+
        '<button class="bh-rm" data-type="kemasan" data-id="'+id+'" type="button">&times;</button>';
    list.appendChild(row);
}

function removeKemasan(id){
    var el=document.getElementById('kem-'+id);
    if(el)el.remove();
    if(document.getElementById('hppResults').classList.contains('show'))calcHPPResults();
}

function getTotalBahan(){
    var total=0;
    document.querySelectorAll('#bahanList .bahan-row').forEach(function(r){
        total+=prsR(r.querySelector('.bh-pr').value)*prsR(r.querySelector('.bh-qt').value);
    });
    return total;
}

function getTotalProduksi(){
    return prsR(document.getElementById('biayaJahit').value)+prsR(document.getElementById('biayaLain').value);
}

function getTotalKemasan(){
    var total=0;
    document.querySelectorAll('#kemasanList .kem-row').forEach(function(r){
        total+=prsR(r.querySelector('.kem-pr').value);
    });
    return total;
}

function calcHPPResults(){
    var bahan=getTotalBahan(),produksi=getTotalProduksi(),kemasan=getTotalKemasan(),
        grand=bahan+produksi+kemasan;
    document.getElementById('hppBahanTotal').textContent='Rp '+fmtR(bahan);
    document.getElementById('hppProdTotal').textContent='Rp '+fmtR(produksi);
    document.getElementById('hppKemTotal').textContent='Rp '+fmtR(kemasan);
    document.getElementById('hppGrandTotal').textContent='Rp '+fmtR(grand);
    var af=prsR(document.getElementById('hppAdminFee').value)||0;
    af=Math.min(af,99);
    var nett=af>0?Math.round(grand/(1-af/100)):grand;
    document.getElementById('hppNettNote').textContent='Biaya nyata setelah fee admin '+af+'%';
    document.getElementById('hppNett').textContent='Rp '+fmtR(nett);
    lastHPPValue=grand;
    updateMarginReco();
    var res=document.getElementById('hppResults');
    res.style.display='';res.offsetHeight;res.classList.add('show');
}

function updateMarginReco(){
    if(lastHPPValue<=0)return;
    var margin=parseInt(document.getElementById('hppMargin').value,10)||30,
        reco=Math.round(lastHPPValue/(1-margin/100));
    document.getElementById('hppMarginVal').textContent=margin+'%';
    document.getElementById('hppRecoPrice').textContent='Rp '+fmtR(reco);
    document.getElementById('hppFormula').innerHTML='Harga Jual = Rp '+fmtR(lastHPPValue)+' &divide; (1 &minus; '+margin+'%) = <strong>Rp '+fmtR(reco)+'</strong>';
}

function gunakanHPP(){
    if(lastHPPValue<=0){toast('Hitung HPP terlebih dahulu','excl','var(--danger)');return}
    document.getElementById('inputHPP').value=fmtR(lastHPPValue);
    document.getElementById('inpGrid').scrollIntoView({behavior:'smooth',block:'center'});
    toast('HPP Rp '+fmtR(lastHPPValue)+' berhasil dimasukkan ke kalkulator harga jual','chk','var(--accent)');
}

/* HPP event listeners */
document.getElementById('addBahanBtn').addEventListener('click',function(){addBahan('','','')});
document.getElementById('addKemasanBtn').addEventListener('click',function(){addKemasan('','')});

/* Sync Nama Produk antara HPP Calculator dan Input Data */
var hppNamaInput=document.getElementById('hppNamaProduk');
var mainNamaInput=document.getElementById('inputNama');
if(hppNamaInput&&mainNamaInput){
    hppNamaInput.addEventListener('input',function(){mainNamaInput.value=this.value});
    mainNamaInput.addEventListener('input',function(){hppNamaInput.value=this.value});
}

document.getElementById('bahanList').addEventListener('input',function(e){
    var row=e.target.closest('.bahan-row');
    if(!row)return;
    var id=parseInt(row.id.replace('bahan-',''),10);
    if(e.target.classList.contains('bh-pr')||e.target.classList.contains('bh-qt'))calcBahanSub(id);
});

document.getElementById('kemasanList').addEventListener('input',function(e){
    if(!e.target.classList.contains('kem-pr'))return;
    var raw=e.target.value.replace(/\./g,'').replace(/[^0-9]/g,'');
    e.target.value=raw===''?'':fmtR(parseInt(raw,10));
});

document.getElementById('bahanList').addEventListener('click',function(e){
    var btn=e.target.closest('.bh-rm');
    if(!btn||btn.dataset.type!=='bahan')return;
    removeBahan(parseInt(btn.dataset.id,10));
});

document.getElementById('kemasanList').addEventListener('click',function(e){
    var btn=e.target.closest('.bh-rm');
    if(!btn||btn.dataset.type!=='kemasan')return;
    removeKemasan(parseInt(btn.dataset.id,10));
});

document.getElementById('biayaJahit').addEventListener('input',function(e){
    var r=e.target.value.replace(/\./g,'').replace(/[^0-9]/g,'');
    e.target.value=r===''?'':fmtR(parseInt(r,10));
});
document.getElementById('biayaLain').addEventListener('input',function(e){
    var r=e.target.value.replace(/\./g,'').replace(/[^0-9]/g,'');
    e.target.value=r===''?'':fmtR(parseInt(r,10));
});
document.getElementById('hppAdminFee').addEventListener('input',function(e){
    var r=e.target.value.replace(/[^0-9]/g,'');
    e.target.value=r===''?'':Math.min(parseInt(r,10)||0,99).toString();
    if(document.getElementById('hppResults').classList.contains('show'))calcHPPResults();
});
document.getElementById('hppMargin').addEventListener('input',function(){updateMarginReco()});
document.getElementById('btnGunakanHPP').addEventListener('click',gunakanHPP);

document.getElementById('btnHPP').addEventListener('click',function(){
    if(!currentUser){showAuthModal();toast('Silakan login atau daftar terlebih dahulu','lock','var(--warning)');return}
    var bahan=getTotalBahan(),produksi=getTotalProduksi(),kemasan=getTotalKemasan(),grand=bahan+produksi+kemasan;
    if(grand<=0){toast('Masukkan minimal satu komponen biaya','excl','var(--danger)');return}
    var btn=document.getElementById('btnHPP');
    btn.classList.add('loading');
    setTimeout(function(){calcHPPResults();btn.classList.remove('loading');toast('HPP berhasil dihitung: Rp '+fmtR(grand),'chk','var(--accent)')},600);
});

/* Init default rows */
addBahan('','','');
addBahan('','','');
addKemasan('Plastik Packing','1.500');
addKemasan('Polymailer','3.500');

/* ========== AUTH & HISTORY ========== */
var currentUser=null;

function getSession(){
    try{var s=localStorage.getItem('pc_session');return s?JSON.parse(s):null}catch(e){return null}
}
function setSession(user){
    localStorage.setItem('pc_session',JSON.stringify({user:user}));
}
function clearSession(){
    localStorage.removeItem('pc_session');
    currentUser=null;
}
function authHeaders(){
    return {'Content-Type':'application/json'};
}

function checkAuth(){
    var s=getSession();
    if(!s){currentUser=null;updateNavUI();return}
    currentUser=s.user;
    updateNavUI();
    loadHistory();
}

function showAuthModal(){
    document.getElementById('authModal').classList.add('show');
    hideAuthErr();
}
function hideAuthModal(){document.getElementById('authModal').classList.remove('show');hideAuthErr()}
function showAuthErr(m){var e=document.getElementById('authErr');e.textContent=m;e.classList.add('show')}
function hideAuthErr(){document.getElementById('authErr').classList.remove('show')}

function updateNavUI(){
    var navR=document.getElementById('navRight');
    var lockN=document.getElementById('hppLockNotice');
    if(!navR)return;
    if(currentUser){
        var initials=currentUser.name?currentUser.name.charAt(0).toUpperCase():currentUser.email.charAt(0).toUpperCase();
        var displayName=currentUser.name||currentUser.email.split('@')[0];
        navR.innerHTML='<div class="nav-user-btn" id="navUserBtn" type="button"><div class="nav-user-avatar">'+initials+'</div><span>'+displayName+'</span></div><a href="/admin" class="nav-admin-btn" title="Admin Panel"><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>Admin</a>';
        document.getElementById('navUserBtn').addEventListener('click',function(){
            if(confirm('Logout dari akun '+displayName+'?')){clearSession();currentUser=null;updateNavUI();hideHistory();toast('Berhasil logout','chk','var(--accent)')}
        });
        document.getElementById('historySection').style.display='';
        if(lockN)lockN.style.display='none';
    }else{
        navR.innerHTML='<div style="display:flex;align-items:center;gap:6px;font-size:.76rem;color:var(--fg-muted);"><svg class="ico" style="color:var(--accent);width:.7rem;height:.7rem;"><use href="#i-shield"/></svg> Kalkulasi Lokal</div><button class="nav-login-btn" id="navLoginBtn" type="button"><svg class="ico" style="width:.85rem;height:.85rem"><use href="#i-user"/></svg> Masuk / Daftar</button><a href="/admin" class="nav-admin-btn" title="Admin Panel"><svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>Admin</a>';
        document.getElementById('navLoginBtn').addEventListener('click',showAuthModal);
        document.getElementById('historySection').style.display='none';
        if(lockN)lockN.style.display='';
    }
}

document.getElementById('authCloseBtn').addEventListener('click',hideAuthModal);
document.getElementById('authModal').addEventListener('click',function(e){if(e.target===this)hideAuthModal()});
document.getElementById('navLoginBtn').addEventListener('click',showAuthModal);
var lockNoticeEl=document.getElementById('hppLockNotice');
if(lockNoticeEl)lockNoticeEl.addEventListener('click',showAuthModal);

document.getElementById('formLogin').addEventListener('submit',function(e){
    e.preventDefault();hideAuthErr();
    var email=document.getElementById('loginEmail').value.trim();
    var pass=document.getElementById('loginPass').value;
    if(!email||!pass){showAuthErr('Email dan password wajib diisi');return}
    var btn=this.querySelector('.auth-submit');btn.disabled=true;btn.textContent='Memproses...';
    var name=email.split('@')[0];
    var demoUser={id:email,name:name,email:email};
    currentUser=demoUser;
    setSession(demoUser);
    updateNavUI();
    hideAuthModal();
    toast('Selamat datang, '+name+'!','chk','var(--accent)');
    loadHistory();
    btn.disabled=false;btn.innerHTML='<svg class="ico" style="width:.9rem;height:.9rem"><use href="#i-user"/></svg> Masuk Sekarang';
});

/* History functions */
function saveCalculation(){
    if(!currentUser)return;
    var hpp=prsR(iHPP.value),pft=prsR(iPft.value);
    var nama=document.getElementById('inputNama').value.trim()||'Tanpa Nama';
    var data={id:Date.now().toString(),namaProduk:nama,hpp:hpp,targetProfit:pft,feeShopee:parseInt(fS.value),feeTokped:parseInt(fT.value),feeTiktok:parseInt(fK.value),feeLazada:parseInt(fL.value),createdAt:new Date().toISOString()};
    if(lastBest){
        ['Shopee','Tokped','Tiktok','Lazada'].forEach(function(mk){
            var priceEl=document.getElementById('price'+mk);
            var priceText=priceEl?priceEl.textContent:'';
            data['hasil'+mk]=priceText.includes('---')?null:parseInt(priceText.replace(/[^0-9]/g,''));
        });
        ['Shopee','Tokped','Tiktok','Lazada'].forEach(function(mk){
            var hj=data['hasil'+mk];
            if(hj){
                var feePct=mk==='Shopee'?data.feeShopee:mk==='Tokped'?data.feeTokped:mk==='Tiktok'?data.feeTiktok:data.feeLazada;
                data['feeAmount'+mk]=Math.round(hj*feePct/100);
                data['profit'+mk]=pft;
            }
        });
    }
    var history=JSON.parse(localStorage.getItem('pc_history_'+currentUser.id)||'[]');
    history.unshift(data);
    if(history.length>50)history=history.slice(0,50);
    localStorage.setItem('pc_history_'+currentUser.id,JSON.stringify(history));
    loadHistory();
    toast('Riwayat berhasil disimpan','chk','var(--accent)');
}

function loadHistory(){
    if(!currentUser)return;
    var sec=document.getElementById('historySection');
    sec.style.display='';
    var history=JSON.parse(localStorage.getItem('pc_history_'+currentUser.id)||'[]');
    renderHistory(history);
    var exportRow=document.getElementById('historyExportRow');
    if(exportRow)exportRow.style.display=history.length>0?'':'none';
}

function renderHistory(items){
    var c=document.getElementById('historyContent');
    var cnt=document.getElementById('historyCount');
    cnt.textContent=items.length;
    if(items.length===0){
        c.innerHTML='<div class="history-empty"><svg class="ico" style="width:2rem;height:2rem"><use href="#i-clock"/></svg>Belum ada riwayat perhitungan. Mulai hitung produk Anda sekarang!</div>';
        var exportRow=document.getElementById('historyExportRow');
        if(exportRow)exportRow.style.display='none';
        return;
    }
    var exportRow=document.getElementById('historyExportRow');
    if(exportRow)exportRow.style.display='';
    var html='<div class="history-list">';
    items.forEach(function(it){
        var date=new Date(it.createdAt).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
        var prices='';
        if(it.hasilShopee)prices+='<span class="history-item-price shopee">S Rp '+fmtR(it.hasilShopee)+'</span>';
        if(it.hasilTokped)prices+='<span class="history-item-price tokped">T Rp '+fmtR(it.hasilTokped)+'</span>';
        if(it.hasilTiktok)prices+='<span class="history-item-price tiktok">TT Rp '+fmtR(it.hasilTiktok)+'</span>';
        if(it.hasilLazada)prices+='<span class="history-item-price lazada">L Rp '+fmtR(it.hasilLazada)+'</span>';
        html+='<div class="history-item" data-id="'+it.id+'"><div class="history-item-info"><div class="history-item-name">'+it.namaProduk+'</div><div class="history-item-meta"><span>HPP Rp '+fmtR(it.hpp)+'</span><span>Profit Rp '+fmtR(it.targetProfit)+'</span></div><div class="history-item-date">'+date+'</div></div><div class="history-item-prices">'+prices+'</div><div class="history-item-export"><button class="he" data-export-excel="'+it.id+'" title="Export Excel"><svg class="ico" style="width:.7rem;height:.7rem"><use href="#i-table"/></svg></button><button class="hp" data-export-pdf="'+it.id+'" title="Export PDF"><svg class="ico" style="width:.7rem;height:.7rem"><use href="#i-file"/></svg></button><button data-del="'+it.id+'" type="button" title="Hapus"><svg class="ico" style="width:.8rem;height:.8rem"><use href="#i-trash"/></svg></button></div></div>';
    });
    html+='</div>';
    c.innerHTML=html;

    c.querySelectorAll('[data-export-excel]').forEach(function(btn){
        btn.addEventListener('click',function(e){
            e.stopPropagation();
            exportSingle('excel',this.getAttribute('data-export-excel'));
        });
    });
    c.querySelectorAll('[data-export-pdf]').forEach(function(btn){
        btn.addEventListener('click',function(e){
            e.stopPropagation();
            exportSingle('pdf',this.getAttribute('data-export-pdf'));
        });
    });

    c.querySelectorAll('[data-del]').forEach(function(btn){
        btn.addEventListener('click',function(e){
            e.stopPropagation();
            var id=this.getAttribute('data-del');
            if(!confirm('Hapus riwayat ini?'))return;
            var history=JSON.parse(localStorage.getItem('pc_history_'+currentUser.id)||'[]');
            history=history.filter(function(h){return h.id!==id});
            localStorage.setItem('pc_history_'+currentUser.id,JSON.stringify(history));
            loadHistory();
            toast('Riwayat dihapus','chk','var(--accent)');
        });
    });

    c.querySelectorAll('.history-item').forEach(function(item){
        item.addEventListener('click',function(){
            var id=this.getAttribute('data-id');
            var found=items.find(function(i){return i.id===id});
            if(!found)return;
            document.getElementById('inputNama').value=found.namaProduk==='Tanpa Nama'?'':found.namaProduk;
            document.getElementById('inputHPP').value=fmtR(found.hpp);
            document.getElementById('inputProfit').value=fmtR(found.targetProfit);
            fS.value=found.feeShopee;fvS.textContent=found.feeShopee+'%';
            fT.value=found.feeTokped;fvT.textContent=found.feeTokped+'%';
            fK.value=found.feeTiktok;fvK.textContent=found.feeTiktok+'%';
            if(found.feeLazada!==undefined){fL.value=found.feeLazada;fvL.textContent=found.feeLazada+'%'}
            document.getElementById('inpGrid').scrollIntoView({behavior:'smooth',block:'center'});
            toast('Data dari riwayat berhasil dimuat','chk','var(--accent)');
        });
    });
}

function hideHistory(){document.getElementById('historySection').style.display='none'}

/* ========== EXPORT FUNCTIONS ========== */
function getCurrentCalcData(){
    var hpp=prsR(iHPP.value),pft=prsR(iPft.value);
    var nama=document.getElementById('inputNama').value.trim()||'Tanpa Nama';
    var data={namaProduk:nama,hpp:hpp,targetProfit:pft,feeShopee:parseInt(fS.value),feeTokped:parseInt(fT.value),feeTiktok:parseInt(fK.value),feeLazada:parseInt(fL.value),createdAt:new Date().toISOString()};
    ['Shopee','Tokped','Tiktok','Lazada'].forEach(function(mk){
        var priceEl=document.getElementById('price'+mk);
        var priceText=priceEl?priceEl.textContent:'';
        data['hasil'+mk]=priceText.includes('---')?null:parseInt(priceText.replace(/[^0-9]/g,''));
        if(data['hasil'+mk]){
            var feePct=mk==='Shopee'?data.feeShopee:mk==='Tokped'?data.feeTokped:mk==='Tiktok'?data.feeTiktok:data.feeLazada;
            data['feeAmount'+mk]=Math.round(data['hasil'+mk]*feePct/100);
            data['profit'+mk]=pft;
        }
    });
    return data;
}

function exportCurrent(type){
    if(!currentUser){showAuthModal();toast('Silakan login terlebih dahulu','lock','var(--warning)');return}
    var hpp=prsR(iHPP.value);
    if(hpp<=0){toast('Tidak ada data perhitungan untuk diexport','excl','var(--danger)');return}
    var btn=document.getElementById('btnExport'+(type==='excel'?'Excel':'PDF'));
    btn.classList.add('export-loading');
    try{
        var calcData=getCurrentCalcData();
        if(type==='excel'){
            exportToExcel([calcData],'PriceCraft_'+calcData.namaProduk.replace(/[^a-zA-Z0-9]/g,'_')+'_'+new Date().toISOString().slice(0,10));
        }else{
            exportToPDF([calcData],'PriceCraft_'+calcData.namaProduk.replace(/[^a-zA-Z0-9]/g,'_')+'_'+new Date().toISOString().slice(0,10));
        }
        toast('Export '+(type==='excel'?'Excel':'PDF')+' berhasil diunduh','chk','var(--accent)');
    }catch(e){toast('Export gagal: '+e.message,'excl','var(--danger)')}
    btn.classList.remove('export-loading');
}

function exportAll(type){
    if(!currentUser)return;
    var btn=document.getElementById('btnExportAll'+(type==='excel'?'Excel':'PDF'));
    btn.classList.add('export-loading');
    try{
        var history=JSON.parse(localStorage.getItem('pc_history_'+currentUser.id)||'[]');
        if(history.length===0){toast('Tidak ada data untuk diexport','excl','var(--danger)');btn.classList.remove('export-loading');return}
        var fname='PriceCraft_Semua_'+new Date().toISOString().slice(0,10);
        if(type==='excel'){
            exportToExcel(history,fname);
        }else{
            exportToPDF(history,fname);
        }
        toast('Export semua data '+(type==='excel'?'Excel':'PDF')+' berhasil','chk','var(--accent)');
    }catch(e){toast('Export gagal: '+e.message,'excl','var(--danger)')}
    btn.classList.remove('export-loading');
}

function exportSingle(type,id){
    if(!currentUser)return;
    toast('Mengexport '+(type==='excel'?'Excel':'PDF')+'...','info','var(--accent)');
    try{
        var history=JSON.parse(localStorage.getItem('pc_history_'+currentUser.id)||'[]');
        var item=history.find(function(h){return h.id===id});
        if(!item){toast('Data tidak ditemukan','excl','var(--danger)');return}
        var fname='PriceCraft_Item_'+new Date().toISOString().slice(0,10);
        if(type==='excel'){
            exportToExcel([item],fname);
        }else{
            exportToPDF([item],fname);
        }
        toast('Export berhasil','chk','var(--accent)');
    }catch(e){toast('Export gagal: '+e.message,'excl','var(--danger)')}
}

/* Save & Export button event listeners */
document.getElementById('btnSaveCalc').addEventListener('click',function(){
    if(!currentUser){showAuthModal();toast('Silakan login terlebih dahulu','lock','var(--warning)');return}
    var hpp=prsR(iHPP.value);
    if(hpp<=0){toast('Tidak ada data perhitungan untuk disimpan','excl','var(--danger)');return}
    var btn=this;
    btn.classList.add('saved');
    saveCalculation();
    setTimeout(function(){btn.classList.remove('saved')},2000);
});
document.getElementById('btnExportExcel').addEventListener('click',function(){exportCurrent('excel')});
document.getElementById('btnExportPDF').addEventListener('click',function(){exportCurrent('pdf')});
document.getElementById('btnExportAllExcel').addEventListener('click',function(){exportAll('excel')});
document.getElementById('btnExportAllPDF').addEventListener('click',function(){exportAll('pdf')});


/* ========== CLIENT-SIDE EXPORT FUNCTIONS ========== */
function exportToExcel(calculations,filename){
    if(typeof XLSX==='undefined'){toast('Library Excel belum dimuat. Coba lagi.','excl','var(--danger)');return}
    var wb=XLSX.utils.book_new();
    var wsData=[['Nama Produk','HPP','Target Profit','Fee Shopee','Fee Tokopedia','Fee TikTok','Fee Lazada','Harga Shopee','Harga Tokopedia','Harga TikTok','Harga Lazada','Tanggal']];
    calculations.forEach(function(c){
        wsData.push([c.namaProduk,c.hpp,c.targetProfit,c.feeShopee+'%',c.feeTokped+'%',c.feeTiktok+'%',c.feeLazada+'%',c.hasilShopee||'-',c.hasilTokped||'-',c.hasilTiktok||'-',c.hasilLazada||'-',c.createdAt?new Date(c.createdAt).toLocaleDateString('id-ID'):'-']);
    });
    var ws=XLSX.utils.aoa_to_sheet(wsData);
    ws['!cols']=[{wch:20},{wch:12},{wch:14},{wch:10},{wch:10},{wch:10},{wch:10},{wch:14},{wch:14},{wch:14},{wch:14},{wch:14}];
    XLSX.utils.book_append_sheet(wb,ws,'Perhitungan');
    XLSX.writeFile(wb,filename+'.xlsx');
}

function exportToPDF(calculations,filename){
    if(typeof window.jspdf==='undefined'){toast('Library PDF belum dimuat. Coba lagi.','excl','var(--danger)');return}
    var doc=new window.jspdf.jsPDF();
    doc.setFontSize(18);doc.setTextColor(0,200,83);
    doc.text('PriceCraft - Laporan Perhitungan',14,22);
    doc.setFontSize(10);doc.setTextColor(100);
    doc.text('Diekspor pada: '+new Date().toLocaleString('id-ID'),14,30);
    var y=42;
    calculations.forEach(function(c,i){
        if(y>260){doc.addPage();y=20}
        doc.setFillColor(240,247,242);doc.roundedRect(14,y-6,182,8,2,2,'F');
        doc.setFontSize(11);doc.setTextColor(0);
        doc.text((i+1)+'. '+c.namaProduk,16,y);
        doc.setFontSize(9);doc.setTextColor(100);y+=6;
        doc.text('HPP: Rp '+fmtR(c.hpp)+'  |  Profit: Rp '+fmtR(c.targetProfit)+'  |  Fee: S'+c.feeShopee+'% T'+c.feeTokped+'% TT'+c.feeTiktok+'% L'+c.feeLazada+'%',16,y);
        y+=5;
        if(c.hasilShopee||c.hasilTokped||c.hasilTiktok||c.hasilLazada){
            var prices='Harga: ';
            if(c.hasilShopee)prices+='Shopee Rp '+fmtR(c.hasilShopee)+'  ';
            if(c.hasilTokped)prices+='Tokopedia Rp '+fmtR(c.hasilTokped)+'  ';
            if(c.hasilTiktok)prices+='TikTok Rp '+fmtR(c.hasilTiktok)+'  ';
            if(c.hasilLazada)prices+='Lazada Rp '+fmtR(c.hasilLazada);
            doc.text(prices,16,y);
        }
        y+=8;
        doc.setDrawColor(220,220,220);doc.line(14,y-4,196,y-4);
    });
    doc.save(filename+'.pdf');
}

/* ========== THEME TOGGLE ========== */
var currentTheme=localStorage.getItem('pc-theme')||'dark';
function applyTheme(t){
    currentTheme=t;
    document.documentElement.setAttribute('data-theme',t);
    localStorage.setItem('pc-theme',t);
    var sunI=document.getElementById('iconSun');
    var moonI=document.getElementById('iconMoon');
    if(sunI&&moonI){sunI.style.display=t==='light'?'block':'none';moonI.style.display=t==='dark'?'block':'none'}
}
function toggleTheme(){applyTheme(currentTheme==='dark'?'light':'dark')}
applyTheme(currentTheme);
document.getElementById('themeToggle').addEventListener('click',toggleTheme);

/* ========== TIPS PRICING MODAL ========== */
var tipsModal=document.getElementById('tipsModal');
function showTipsModal(){if(tipsModal)tipsModal.classList.add('show')}
function hideTipsModal(){if(tipsModal)tipsModal.classList.remove('show')}
document.getElementById('btnTipsPricing').addEventListener('click',showTipsModal);
document.getElementById('tipsCloseBtn').addEventListener('click',hideTipsModal);
if(tipsModal)tipsModal.addEventListener('click',function(e){if(e.target===this)hideTipsModal()});

/* ========== MULAI HITUNG BUTTON ========== */
document.getElementById('btnMulaiHitung').addEventListener('click',function(){
    var hppSection=document.getElementById('hppSection');
    if(hppSection)hppSection.scrollIntoView({behavior:'smooth',block:'start'});
});

/* ========== MARKETPLACE FEE AUTO-UPDATE ========== */
var MARKETPLACE_FEES = {
    lastUpdated: '2026-05-01',
    categories: {
        'Fashion': {
            Shopee: { admin: 10, total: '12-14%', note: 'Admin + GOX' },
            Tokopedia: { admin: 8, total: '10-12%', note: 'Komisi + Layanan' },
            Tiktok: { admin: 8, total: '10-13%', note: 'Komisi + Affiliate' },
            Lazada: { admin: 6, total: '6-8%', note: 'Komisi Platform' }
        },
        'Elektronik': {
            Shopee: { admin: 6, total: '8-10%', note: 'Admin + Payment' },
            Tokopedia: { admin: 7, total: '9-11%', note: 'Komisi + Layanan' },
            Tiktok: { admin: 6, total: '8-11%', note: 'Komisi + Affiliate' },
            Lazada: { admin: 4, total: '4-6%', note: 'Komisi Platform' }
        },
        'FMCG': {
            Shopee: { admin: 10, total: '12-14%', note: 'Admin + GOX' },
            Tokopedia: { admin: 9, total: '11-13%', note: 'Komisi + Layanan' },
            Tiktok: { admin: 7, total: '9-12%', note: 'Komisi + Affiliate' },
            Lazada: { admin: 5, total: '5-7%', note: 'Komisi Platform' }
        },
        'Lainnya': {
            Shopee: { admin: 8, total: '10-12%', note: 'Standar' },
            Tokopedia: { admin: 8, total: '10-12%', note: 'Standar' },
            Tiktok: { admin: 7, total: '9-12%', note: 'Standar' },
            Lazada: { admin: 5, total: '5-7%', note: 'Standar' }
        }
    }
};

function renderFeeUpdateGrid(category) {
    var cat = MARKETPLACE_FEES.categories[category] || MARKETPLACE_FEES.categories['Lainnya'];
    var grid = document.getElementById('feeUpdateGrid');
    if (!grid) return;
    var mkKeys = ['Shopee', 'Tokopedia', 'Tiktok', 'Lazada'];
    var mkClasses = { Shopee: 'shopee', Tokopedia: 'tokped', Tiktok: 'tiktok', Lazada: 'lazada' };
    var mkLabels = { Shopee: 'Shopee', Tokopedia: 'Tokopedia', Tiktok: 'TikTok Shop', Lazada: 'Lazada' };
    var html = '';
    mkKeys.forEach(function(mk) {
        var d = cat[mk];
        var cls = mkClasses[mk];
        html += '<div class="fee-upd-card ' + cls + '">' +
            '<div class="fee-upd-mk-name"><span class="fee-upd-mk-dot ' + cls + '"></span> ' + mkLabels[mk] + '</div>' +
            '<div class="fee-upd-row"><span class="ful">Fee Admin</span><span class="fuv admin-fee">' + d.admin + '%</span></div>' +
            '<div class="fee-upd-row"><span class="ful">Total Efektif</span><span class="fuv">~' + d.total + '</span></div>' +
            '<div class="fee-upd-row"><span class="ful">Keterangan</span><span class="fuv" style="font-size:.7rem;font-weight:500">' + d.note + '</span></div>' +
            '<div class="fee-upd-note">Info dari ' + mkLabels[mk] + ' seller center</div>' +
            '</div>';
    });
    grid.innerHTML = html;
}

function applyFeesToCalc(category) {
    var cat = MARKETPLACE_FEES.categories[category] || MARKETPLACE_FEES.categories['Lainnya'];
    if (fS) { fS.value = cat.Shopee.admin; if (fvS) fvS.textContent = cat.Shopee.admin + '%'; }
    if (fT) { fT.value = cat.Tokopedia.admin; if (fvT) fvT.textContent = cat.Tokopedia.admin + '%'; }
    if (fK) { fK.value = cat.Tiktok.admin; if (fvK) fvK.textContent = cat.Tiktok.admin + '%'; }
    if (fL) { fL.value = cat.Lazada.admin; if (fvL) fvL.textContent = cat.Lazada.admin + '%'; }
    toast('Fee marketplace diterapkan: ' + category, 'chk', 'var(--accent)');
}

document.getElementById('feeCatSelect').addEventListener('change', function() { renderFeeUpdateGrid(this.value); });
document.getElementById('btnApplyFee').addEventListener('click', function() {
    var cat = document.getElementById('feeCatSelect').value;
    applyFeesToCalc(cat);
});

function checkFeeUpdates() {
    try {
        var lastSeen = localStorage.getItem('pc_fee_last_seen');
        if (lastSeen && lastSeen !== MARKETPLACE_FEES.lastUpdated) {
            var badge = document.getElementById('feeUpdateBadge');
            if (badge) badge.style.display = '';
        }
    } catch(e) {}
}

renderFeeUpdateGrid('Fashion');
checkFeeUpdates();

/* ========== BREAK-EVEN CALCULATOR ========== */
document.getElementById('bepFixedCost').addEventListener('input', fmtInp);
document.getElementById('bepVariableCost').addEventListener('input', fmtInp);
document.getElementById('bepSellingPrice').addEventListener('input', fmtInp);

document.getElementById('btnBEP').addEventListener('click', function() {
    var fc = prsR(document.getElementById('bepFixedCost').value);
    var vc = prsR(document.getElementById('bepVariableCost').value);
    var sp = prsR(document.getElementById('bepSellingPrice').value);
    if (fc <= 0) { toast('Masukkan biaya tetap yang valid', 'excl', 'var(--danger)'); return; }
    if (sp <= 0) { toast('Masukkan harga jual yang valid', 'excl', 'var(--danger)'); return; }
    var margin = sp - vc;
    if (margin <= 0) { toast('Harga jual harus lebih tinggi dari HPP per unit!', 'excl', 'var(--danger)'); return; }

    var btn = document.getElementById('btnBEP');
    btn.classList.add('loading');
    setTimeout(function() {
        try {
            var bep = Math.ceil(fc / margin);
            var marginPct = ((margin / sp) * 100).toFixed(1);
            var revenue = bep * sp;
            var daily = Math.ceil(bep / 30);

            document.getElementById('bepUnits').textContent = fmtR(bep);
            document.getElementById('bepResFixedCost').textContent = 'Rp ' + fmtR(fc);
            document.getElementById('bepResVariableCost').textContent = 'Rp ' + fmtR(vc);
            document.getElementById('bepResSellingPrice').textContent = 'Rp ' + fmtR(sp);
            document.getElementById('bepResMargin').textContent = 'Rp ' + fmtR(margin);
            document.getElementById('bepResMarginPct').textContent = marginPct + '%';
            document.getElementById('bepResRevenue').textContent = 'Rp ' + fmtR(revenue);

            var insEl = document.getElementById('bepInsights');
            var insight = ico('bulb', '0.85rem') + ' ';
            insight += 'Anda perlu menjual minimal <strong>' + fmtR(bep) + ' unit/bulan</strong> (' + daily + ' unit/hari) untuk mencapai titik impas. ';
            insight += 'Setiap unit terjual memberikan margin <strong>Rp ' + fmtR(margin) + '</strong> (' + marginPct + '% dari harga jual). ';
            insight += 'Omzet minimal BEP: <strong>Rp ' + fmtR(revenue) + '/bulan</strong>. ';
            if (bep > 500) {
                insight += '<br><br>' + ico('warn', '0.85rem') + ' <strong>Perhatian:</strong> Target BEP ' + fmtR(bep) + ' unit/bulan cukup tinggi. Pertimbangkan untuk menaikkan harga jual atau menekan biaya produksi.';
            } else if (bep <= 100) {
                insight += '<br><br>' + ico('chk', '0.85rem') + ' <strong>Bagus!</strong> Target BEP rendah (' + daily + ' unit/hari). Bisnis ini cukup sustainable dengan volume penjualan yang realistis.';
            }
            insEl.innerHTML = insight;

            var fEl = document.getElementById('bepFormula');
            fEl.innerHTML = 'BEP = Rp ' + fmtR(fc) + ' / (Rp ' + fmtR(sp) + ' - Rp ' + fmtR(vc) + ') = <strong>' + fmtR(bep) + ' unit</strong>';

            var scGrid = document.getElementById('bepScenarioGrid');
            var targets = [
                { label: 'Profit Rp 1jt', amount: 1000000 },
                { label: 'Profit Rp 2jt', amount: 2000000 },
                { label: 'Profit Rp 5jt', amount: 5000000 },
                { label: 'Profit Rp 10jt', amount: 10000000 }
            ];
            var scHtml = '';
            targets.forEach(function(t) {
                var units = Math.ceil((fc + t.amount) / margin);
                var rev = units * sp;
                scHtml += '<div class="bep-scenario-item">' +
                    '<div class="bep-scenario-label">' + t.label + '</div>' +
                    '<div class="bep-scenario-value">' + fmtR(units) + ' unit</div>' +
                    '<div class="bep-scenario-rev">Omzet Rp ' + fmtR(rev) + '</div></div>';
            });
            scGrid.innerHTML = scHtml;

            var res = document.getElementById('bepResults');
            res.style.display = ''; res.offsetHeight; res.classList.add('show');
            btn.classList.remove('loading');
            toast('BEP berhasil dihitung: ' + fmtR(bep) + ' unit/bulan', 'chk', 'var(--accent)');
        } catch (e) {
            btn.classList.remove('loading');
            toast('Error: ' + e.message, 'excl', 'var(--danger)');
        }
    }, 600);
});

/* Init auth check */
checkAuth();
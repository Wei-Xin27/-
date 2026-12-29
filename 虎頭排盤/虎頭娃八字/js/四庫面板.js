// ************************** 四庫面板 **************************
// 畫面：把 四庫模塊.js 的 四庫.分階段() 結果畫在 #app-四庫。判斷都在模塊裡，這裡只負責顯示。
// 顯示目前選到的最後一個階段（原局、＋大運、＋流年）；和原局狀態不同的標「變」，大運、流年帶來的庫標「新」。
// 面板的接入（初始、排盤、點選大運流年）由 面板模塊.js 統一處理，見檔案最後的註冊。

var 四庫面板 = (function () {
    function 字HTML(字) {
        var 五行 = (typeof 干支五行字體顏色 === "function") ? 干支五行字體顏色(字, "CSS") : "";
        return '<b class="' + 五行 + '">' + 字 + '</b>';
    }

    function 庫HTML(庫, 原局庫) {
        var 原 = 原局庫[庫.位], 標 = "";
        if (原 === undefined) 標 = '<span class="gg-chg">新</span>';
        else if (原.狀態 != 庫.狀態) 標 = '<span class="gg-chg">變</span>';
        var 說 = [];
        if (庫.透) 說.push("庫氣" + 庫.庫氣 + "透於" + 庫.透位.join("、"));
        if (庫.沖) 說.push("被" + 庫.沖位.join("、") + "沖開");
        if (庫.刑) 說.push("被" + 庫.刑位.join("、") + "刑開");
        if (!庫.開) 說.push("庫氣" + 庫.庫氣 + "藏而不用");
        if (原 !== undefined && 原.狀態 != 庫.狀態) 說.push("原局：" + 原.狀態);
        return '<div class="hx-item"><span class="hx-tag ' + (庫.開 ? "hx-合" : "hx-破") + '">' + 庫.狀態 + '</span>' +
            '<span class="hx-members"><span class="hx-chip"><i>' + 庫.位 + '</i>' + 字HTML(庫.支) + '</span>' +
            '<span class="hx-chip"><i>庫氣</i>' + 字HTML(庫.庫氣) + '</span></span>' +
            '<span class="gg-name">' + 庫.庫名 + '</span><span class="hx-tag hx-會">' + 庫.庫類 + '</span>' + 標 +
            '<span class="hx-note">' + 庫.十神 + '；' + 說.join("；") + '</span></div>';
    }

    function 更新(命盤, 選擇大運, 選擇流年) {
        var 階段 = 四庫.分階段(命盤, 選擇大運, 選擇流年), 末 = null;
        for (var i = 0; i < 階段.length; i++) if (階段[i].結果) 末 = 階段[i];
        var 原局庫 = {};
        for (var k = 0; k < 階段[0].結果.庫列.length; k++) 原局庫[階段[0].結果.庫列[k].位] = 階段[0].結果.庫列[k];

        var 明細名 = 末.階段 == "原局" ? "原局" : 末.階段 + "（原局" + (末.階段 == "流年" && 階段[1].結果 ? "＋" + 階段[1].副題 : "") + "＋" + 末.副題 + "）";
        var 庫列 = 末.結果.庫列, 內容 = "";
        if (庫列.length == 0) 內容 = '<div class="hx-empty">沒有辰戌丑未</div>';
        for (var j = 0; j < 庫列.length; j++) 內容 += 庫HTML(庫列[j], 原局庫);

        var html = '<div class="hx-panel"><div class="hx-main-title">四庫</div>' +
            '<div class="hx-group hx-g-原局"><div class="hx-head"><span class="hx-title">' + 明細名 + '</span><span class="hx-sub">日主' + 末.結果.日主 + '</span>' +
            '<span class="hx-count">' + 庫列.length + '</span></div>' + 內容 + '</div>';
        for (var m = 1; m < 階段.length; m++)
            if (!階段[m].結果) html += '<div class="hx-group hx-g-' + 階段[m].階段 + '"><div class="hx-head"><span class="hx-title">' + 階段[m].階段 + '</span></div><div class="hx-empty">' + 階段[m].空 + '</div></div>';
        html += '<div class="hx-foot">辰戌丑未為四庫，庫氣＝藏干最後一個（辰癸、戌丁、丑辛、未乙）。透出：庫氣在天干（日干也算）；沖開：辰戌、丑未互沖；刑開：丑戌未互刑、辰辰自刑。透出、沖開、刑開任一為開庫，都沒有為閉庫。</div></div>';
        $("#app-四庫").html(html);
    }

    return {"更新": 更新};
})();


面板模塊.註冊({
    "名": "四庫",
    "按鈕": "#btn-四庫",
    "容器": "#app-四庫",
    "設定鍵": "四庫",
    "運": function (命盤, 選擇大運, 選擇流年) { 四庫面板.更新(命盤, 選擇大運, 選擇流年); }   // 排盤時（false, false）顯示命盤原局
});

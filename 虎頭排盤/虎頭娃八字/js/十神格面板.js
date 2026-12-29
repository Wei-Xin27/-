// ************************** 十神格面板 **************************
// 畫面：把 十神格模塊.js 的 十神格.分析() 結果畫在 #app-定格。判斷都在模塊裡，這裡只負責顯示。
// 面板的接入（初始、排盤）由 面板模塊.js 統一處理，見檔案最後的註冊。

var 十神格面板 = (function () {
    function 字HTML(字) {
        var 五行 = (typeof 干支五行字體顏色 === "function") ? 干支五行字體顏色(字, "CSS") : "";
        return '<b class="' + 五行 + '">' + 字 + '</b>';
    }

    function 組HTML(色, 標題, 副題, 內容, 數量) {
        var html = '<div class="hx-group hx-g-' + 色 + '"><div class="hx-head"><span class="hx-title">' + 標題 + '</span>';
        if (副題 != "") html += '<span class="hx-sub">' + 副題 + '</span>';
        if (數量 !== undefined) html += '<span class="hx-count">' + 數量 + '</span>';
        return html + '</div>' + 內容 + '</div>';
    }

    function 空(文字) { return '<div class="hx-empty">' + 文字 + '</div>'; }


    function 定格HTML(結果) {
        if (結果.格列.length == 0) return 組HTML("原局", "定格", "日主" + 結果.日主, 空("月令無透干、無三合三會成格、無十神過重，不成格"));
        var 內容 = "";
        for (var i = 0; i < 結果.格列.length; i++) {
            var 格 = 結果.格列[i];
            內容 += '<div class="hx-item"><span class="hx-tag ' + (i == 0 ? "gg-main" : "hx-害") + '">' + (i == 0 ? "定格" : "兼格") + '</span>' +
                '<span class="gg-name">' + 格.格名 + '</span><span class="hx-tag hx-會">' + 格.來源 + '</span>' +
                '<span class="hx-note">' + 格.說明 + '</span></div>';
        }
        return 組HTML("原局", "定格", "日主" + 結果.日主, 內容, 結果.格列.length);
    }


    function 月令HTML(結果) {
        var 令 = 結果.月令, 內容 = "";
        for (var i = 0; i < 令.藏干.length; i++) {
            var 藏 = 令.藏干[i];
            內容 += '<div class="hx-item"><span class="hx-tag ' + (藏.透 ? "hx-合" : "hx-破") + '">' + (藏.透 ? "透" : "不透") + '</span>' +
                '<span class="hx-members"><span class="hx-chip"><i>' + 藏.層 + '</i>' + 字HTML(藏.干) + '</span></span>' +
                '<span class="hx-note">' + 藏.十神 + (藏.透 ? "，透於" + 藏.透位.join("、") : "") + '</span></div>';
        }
        return 組HTML("原局", "月令透干", "月支" + 令.支, 內容);
    }


    function 局HTML(結果) {
        var 內容 = "";
        for (var i = 0; i < 結果.局.length; i++) {
            var 局 = 結果.局[i];
            內容 += '<div class="hx-item"><span class="hx-tag hx-會">' + 局.類別 + '</span><span class="hx-members">';
            for (var m = 0; m < 局.成員.length; m++) {
                if (m > 0) 內容 += '<span class="hx-sep">+</span>';
                內容 += '<span class="hx-chip"><i>' + 局.成員[m].位 + '</i>' + 字HTML(局.成員[m].字) + '</span>';
            }
            內容 += '</span><span class="hx-note">' + 局.五行 + '局（' + 局.群 + '）' + (局.成格 ? '，成' + 局.十神 + '格' : '，食傷局不取格') + '</span></div>';
        }
        return 組HTML("大運", "三合・三會", "", 結果.局.length == 0 ? 空("原局無三合、三會") : 內容, 結果.局.length);
    }


    function 分數HTML(結果) {
        var 門檻 = 十神格.權重門檻, 內容 = "", 最大 = 門檻;
        for (var i = 0; i < 十神格.十神順序.length; i++) 最大 = Math.max(最大, 結果.權重[十神格.十神順序[i]]);
        for (var j = 0; j < 十神格.十神順序.length; j++) {
            var 神 = 十神格.十神順序[j], 分 = 結果.權重[神], 重 = 分 >= 門檻;
            var 明細 = [];
            for (var k = 0; k < 結果.權重明細[神].length; k++) 明細.push(結果.權重明細[神][k].位 + "+" + 結果.權重明細[神][k].值);
            內容 += '<div class="hx-item gg-row"><span class="gg-god">' + 神 + '</span>' +
                '<span class="gg-bar"><i class="' + (重 ? "gg-over" : "") + '" style="width:' + (分 / 最大 * 100) + '%"></i>' +
                '<u style="left:' + (門檻 / 最大 * 100) + '%"></u></span>' +
                '<span class="gg-score' + (重 ? " gg-over" : "") + '">' + 分 + '</span>' +
                '<span class="hx-note">' + (明細.length ? 明細.join("　") : "無") + '</span></div>';
        }
        var 群 = [];
        for (var g = 0; g < 十神格.群順序.length; g++) 群.push(十神格.群順序[g] + " " + 結果.群權重[十神格.群順序[g]]);
        內容 += '<div class="hx-foot">天干（年月時）每個 +1；地支藏干本氣 +1，中氣、餘氣 +0.5；日干不計。達 ' + 門檻 + ' 為過重。<br>五類合計：' + 群.join("　") + '</div>';
        return 組HTML("流年", "十神分數", "過重 ≥ " + 門檻, 內容, 結果.過重.length);
    }


    function 更新(命盤) {
        var 結果 = 十神格.分析(命盤);
        $("#app-定格").html('<div class="hx-panel"><div class="hx-main-title">十神格</div>' +
            定格HTML(結果) + 月令HTML(結果) + 局HTML(結果) + 分數HTML(結果) + '</div>');
    }

    return {"更新": 更新};
})();


面板模塊.註冊({
    "名": "定格",
    "按鈕": "#btn-定格",
    "容器": "#app-定格",
    "設定鍵": "定格",
    "排盤": function (命盤) { 十神格面板.更新(命盤); }
});

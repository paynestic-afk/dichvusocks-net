/**
 * Custom JavaScript for Dichvusocks.net
 * Bootstrap 5.3 compatible version
 */

var baseUrl = document.querySelector("meta[property='baseUrl']").getAttribute("content");

// ============================================
// Back to Top Button
// ============================================
jQuery(window).on("scroll", function() {
    if (jQuery(window).scrollTop() > 300) {
        jQuery('.back-to-top').addClass('show');
    } else {
        jQuery('.back-to-top').removeClass('show');
    }
});

// Smooth scroll to top
jQuery(document).on('click', '.back-to-top', function(e) {
    e.preventDefault();
    jQuery('html, body').animate({ scrollTop: 0 }, 500);
});

// ============================================
// Support Widget Toggle
// ============================================
$(".support").on('click', function() {
    $(this).toggleClass("open");
    $(this).find('.support__card').toggle();
});

// ============================================
// Digital Clock
// ============================================
$(document).ready(function() {
    if ($('#digital-clock').length > 0) {
        $('#digital-clock').clock({ offset: '+7', type: 'digital' });
    }
});

// ============================================
// Helper Functions
// ============================================
function titleCase(str) {
    var splitStr = str.toLowerCase().split(' ');
    for (var i = 0; i < splitStr.length; i++) {
        splitStr[i] = splitStr[i].charAt(0).toUpperCase() + splitStr[i].substring(1);
    }
    return splitStr.join(' ');
}

function checkEmail(email) {
    var filter = /^([a-zA-Z0-9_.-])+@(([a-zA-Z0-9-])+.)+([a-zA-Z0-9]{2,4})+$/;
    if (!filter.test(email)) {
        return false;
    } else {
        return true;
    }
}

function copy(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
        document.execCommand("copy");
    } catch (err) {
        console.error("Unable to copy to clipboard", err);
    }
    document.body.removeChild(textArea);
}

// ============================================
// Login Function
// ============================================
function login() {
    var auth_button_continue = $("#auth_button_continue");
    auth_button_continue.prop("disabled", true);
    var user = encodeURIComponent($("#l_email").val());
    var pass = encodeURIComponent($("#l_password").val());
    var captcha = "";
    
    if (typeof $(".g-recaptcha-response").val() === "string") {
        captcha = $(".g-recaptcha-response").val();
    } else if (typeof $("[name=h-captcha-response]").val() === "string") {
        captcha = $("[name=h-captcha-response]").val();
    } else if (typeof $("[name=captcha]").val() === "string") {
        captcha = $("[name=captcha]").val();
    }
    
    var remme = $("#l_remember")[0] ? $("#l_remember")[0].checked : false;
    var data = "user=" + user + "&pass=" + pass + "&remme=" + remme + "&captcha=" + captcha;
    
    if (user.length < 1) {
        alert('Please enter your email!');
        auth_button_continue.prop("disabled", false);
        return false;
    }
    if (pass.length < 5) {
        alert("Please enter your password.");
        auth_button_continue.prop("disabled", false);
        return false;
    }
    if (captcha.length < 1) {
        alert("Please submit captcha.");
        auth_button_continue.prop("disabled", false);
        return false;
    }
    
    return true;
}

// ============================================
// Register Function
// ============================================
function register() {
    let email = $("#email").val();
    let username = $("#username").val();
    let pass = encodeURIComponent($("#password").val());
    let pass2 = encodeURIComponent($("#password2").val());
    let captcha = "";
    
    if (typeof $(".g-recaptcha-response").val() === "string") {
        captcha = $(".g-recaptcha-response").val();
    } else if (typeof $("[name=h-captcha-response]").val() === "string") {
        captcha = $("[name=h-captcha-response]").val();
    } else if (typeof $("[name=verifyCode]").val() === "string") {
        captcha = $("[name=verifyCode]").val();
    } else {
        alert("Please verify captcha");
        return;
    }
    
    let agree = $("input[type=checkbox]").prop("checked");
    if (agree === false) {
        alert("Please read TOS and confirm!");
        return;
    }
    
    if (false === checkEmail(email)) {
        alert("Email Not Available");
        return;
    }
    if (username === "") {
        alert("Please type username!");
        return;
    }
    if (pass.length < 6) {
        alert("Passwords must be at least six (6) characters long");
        return;
    }
    if (pass !== pass2) {
        alert("The password does not match the password verification field");
        return;
    }
    if (captcha.length < 1) {
        alert("Please submit captcha.");
        return;
    }
    
    let data = "email=" + email + "&pass=" + pass + "&captcha=" + captcha + "&username=" + username;
    $("#submit_btn").attr("disabled", true);
    showloading();
    
    $.ajax({
        type: "POST",
        url: baseUrl + "register",
        data: data,
        success: function(msg) {
            hideloading();
            let res = JSON.parse(msg);
            if (res.status == "success") {
                alert("Registration Successful, Please Login!");
                window.location.href = baseUrl + "login";
            } else {
                let auth_status = $("#auth_status");
                auth_status.show();
                auth_status.html("");
                if (Array.isArray(res.message)) {
                    res.message.forEach((element) => {
                        auth_status.append("<p>" + titleCase(element) + "</p>");
                    });
                } else {
                    auth_status.append("<p>" + titleCase(res.message) + "</p>");
                }
                refreshCaptcha();
            }
        }
    });
}

// ============================================
// Forget Password Function
// ============================================
function forgetPass() {
    let email = $("#email").val();
    let username = $("#username").val();
    let captcha = "";
    
    if (typeof $(".g-recaptcha-response").val() === "string") {
        captcha = $(".g-recaptcha-response").val();
    } else if (typeof $("[name=h-captcha-response]").val() === "string") {
        captcha = $("[name=h-captcha-response]").val();
    } else if (typeof $("[name=verifyCode]").val() === "string") {
        captcha = $("[name=verifyCode]").val();
    }
    
    if (false === checkEmail(email)) {
        alert("Email Not Available");
        $("#auth_button_continue").prop("disabled", false);
        return;
    }
    if (username == "") {
        alert("Please type your user name");
        $("#auth_button_continue").prop("disabled", false);
        return;
    }
    if (captcha == undefined || captcha == "") {
        alert("Please submit captcha.");
        $("#auth_button_continue").prop("disabled", false);
        return;
    }
    
    let data = "email=" + email + "&username=" + username + "&captcha=" + captcha;
    $.ajax({
        type: "POST",
        url: baseUrl + "/user/forgetpass",
        data: data,
        beforeSend: function() {
            showloading();
            $("#auth_button_continue").prop("disabled", true);
        },
        success: function(msg) {
            $("#auth_button_continue").prop("disabled", false);
            hideloading();
            eval(msg);
            refreshCaptcha();
        }
    });
}

// ============================================
// Change Password Function
// ============================================
function changepass() {
    var auth_button_continue = $("#auth_button_continue");
    auth_button_continue.prop("disabled", true);
    var oldpass = encodeURIComponent($("#oldpass").val());
    var newpass = encodeURIComponent($("#newpass").val());
    var renewpass = encodeURIComponent($("#renewpass").val());
    
    if (oldpass.length < 6) {
        alert('Please enter Current Password!');
        auth_button_continue.prop("disabled", false);
        return;
    }
    if (newpass.length < 6) {
        alert("New Passwords must be at least six (6) characters long");
        auth_button_continue.prop("disabled", false);
        return;
    }
    if (newpass != renewpass) {
        alert('The password does not match the password verification field');
        auth_button_continue.prop("disabled", false);
        return;
    }
    
    var data = "oldpass=" + oldpass + "&newpass=" + newpass + "&renewpass=" + renewpass;
    $.ajax({
        type: "POST",
        url: baseUrl + "/user/update",
        data: data,
        success: function(msg) {
            auth_button_continue.prop("disabled", false);
            eval(msg);
        }
    });
}

// ============================================
// Search Order History
// ============================================
function searchOrder(page) {
    $.ajax({
        type: "GET",
        url: baseUrl + "orderhistory&page=" + page,
        success: function(msg) {
            var res = JSON.parse(msg);
            $(".wrapper").html(res.done);
        }
    });
}

// ============================================
// Refresh Captcha
// ============================================
function refreshCaptcha() {
    if (typeof $(".g-recaptcha-response").val() === "string" && typeof grecaptcha !== 'undefined') {
        grecaptcha.reset();
    } else if (typeof $("[name=h-captcha-response]").val() === "string" && typeof hcaptcha !== 'undefined') {
        hcaptcha.reset();
    } else if (typeof $("[name=verifyCode]").val() === "string") {
        let url = $("#refreshCaptcha").val();
        $.ajax({
            type: "GET",
            url: url,
            dataType: "json",
            success: function(response) {
                if (response) {
                    $("#form-captcha").attr("src", response.url);
                } else {
                    alert("Error getting new captcha.");
                }
            },
            error: function() {
                alert("Error getting new captcha.");
            }
        });
    }
}

// ============================================
// Socks View Functions
// ============================================
function show_socks_info(
    id, ip, port, username, password, host, country, state, city, 
    zipcode, speed, note, realIp, blacklist, online, lastview, useType
) {
    let data;

    if (username !== "") {
        const copyText = `${ip}:${port}:${username}:${password}`;
        data = `
            <td style="font-weight: 700; font-size: 14;">
                <a href="javascript:void(0);" onclick="copy('${copyText}')">
                    ${copyText}
                </a>
            </td>
        `;
    } else {
        const copyText = `${ip}:${port}`;
        data = `
            <td style="font-weight: 700; font-size: 14;">
                <a href="javascript:void(0);" onclick="copy('${copyText}')">
                    ${copyText}
                </a>
            </td>
        `;
    }

    data += "<td>" + country + "</td>";
    data += "<td>" + state + "</td>";
    data += "<td>" + city + "</td>";
    data += "<td>" + host + "</td>";
    data += "<td>" + online + "</td>";
    data += "<td>" + zipcode + "</td>";
    data += "<td>" + lastview + "</td>";
    data += '<td><a style="color:red; font-size:14px; font-weight: 700;" href="javascript:void(0)" onClick="checkBlacklist(' +
        id + ",'" + realIp + "')\">" + blacklist + "</a></td>";
    data += "<td>" + speed + "</td>";
    data += "<td>" + useType + "</td>";
    $("#socks_" + id).html(data);
    let total = parseInt($("#totalView").html());
    $("#totalView").html(total + 1);
}

function viewsocks(id) {
    $.ajax({
        type: "GET",
        url: baseUrl + "viewsocks&id=" + id,
        beforeSend: waitloadsocks(id),
        success: function(msg) {
            eval(msg);
        },
        error: function(code) {
            let row = $("#ip_socks_" + id);
            if (code.status == "529") {
                row.html("<center>Too fast, please slowly.</center>");
                return;
            } else {
                row.html("<center>Server is busy.</center>");
            }
        }
    });
}

function viewsocksSSE(id) {
    waitloadsocks(id);

    if (typeof EventSource === "undefined") {
        viewsocks(id);
        return;
    }

    const eventSource = new EventSource(baseUrl + "viewsockssse&id=" + id);
    const row = $("#ip_socks_" + id);

    eventSource.addEventListener("complete", function(e) {
        try {
            const data = JSON.parse(e.data);
            if (data.id && data.ip) {
                show_socks_info(
                    data.id, data.ip, data.port, data.username || "", data.password || "",
                    data.host || "", data.country || "", data.region || "", data.city || "",
                    data.zipcode || "", data.speed || "", "", data.realIp || "",
                    data.blacklist || "", data.online || "", data.lastView || "", data.useType || ""
                );
            }
            eventSource.close();
        } catch (err) {
            console.error("Error parsing complete:", err);
            eventSource.close();
        }
    });

    eventSource.addEventListener("error", function(e) {
        try {
            const data = JSON.parse(e.data);
            let errorMsg = data.data || "Server is busy.";
            if (data.code == 529) {
                errorMsg = "Too fast, please slowly.";
            }
            row.html("<center>" + errorMsg + "</center>");
            eventSource.close();
        } catch (err) {
            row.html("<center>Server is busy.</center>");
            eventSource.close();
        }
    });

    setTimeout(function() {
        if (eventSource.readyState !== EventSource.CLOSED) {
            eventSource.close();
            if (row.html().indexOf("center") === -1) {
                row.html("<center>Server is busy.</center>");
            }
        }
    }, 10000);
}

function waitloadsocks(id) {
    $("#ip_socks_" + id).html(
        "<center><img src='" + baseUrl + "/images/wait_socks.gif' alt='Wait......' /></center>"
    );
}

// ============================================
// Loading Indicator
// ============================================
function showloading() {
    showmark(0.9);
    let winH = $(window).height();
    let winW = $(window).width();
    if ($("#loading").length > 0) {
        $("#loading").css("top", winH / 2 - $("#loading").height() / 2);
        $("#loading").css("left", winW / 2 - $("#loading").width() / 2);
        $("#loading").show();
    }
}

function hideloading() {
    $("#loading").hide();
    close_mark();
}

function showmark(opac) {
    let width = $(document).width();
    let height = $(document).height();
    if ($("#mark").length > 0) {
        $("#mark").css({ width: width, height: height, top: "0px" });
        $("#mark").css({ opacity: opac });
        $("#mark").fadeIn(1000);
    }
}

function close_mark() {
    $("#mark").hide();
}

// ============================================
// Search Log
// ============================================
function searchLog(page) {
    $.ajax({
        type: "GET",
        url: baseUrl + "profile&page=" + page,
        success: function(msg) {
            let res = JSON.parse(msg);
            $(".wrapper").html(res.done);
        }
    });
}

// ============================================
// Socks Dropdown Handlers
// ============================================
$(document).ready(function() {
    const cityDropdown = $("#search_city");
    const blacklistDropdown = $("#search_blacklist");
    const authDropdown = $("#auth");
    const useTypeDropdown = $("#useType");
    const countryDropdown = $("#search_country");
    const regionDropdown = $("#search_region");

    authDropdown.on("change", function() {
        resetCountry();
        $.ajax({
            url: "/Sort/Auth",
            type: "POST",
            data: { auth: authDropdown.val() },
            success: function(data) {
                const parsedData = JSON.parse(data);
                renderCountryData(parsedData.country || []);
                renderUseTypeData(parsedData.useType || []);
            },
            error: function() {
                console.error("Error fetching Auth data");
            }
        });
    });

    useTypeDropdown.on("change", function() {
        resetCountry();
        resetZipcode();
        resetHostname();
        $.ajax({
            url: "/Sort/UseType",
            type: "POST",
            data: {
                auth: authDropdown.val(),
                useType: useTypeDropdown.val()
            },
            success: function(data) {
                const parsedData = JSON.parse(data);
                renderCountryData(parsedData.country || []);
            },
            error: function() {
                console.error("Error fetching UseType data");
            }
        });
    });

    countryDropdown.on("change", function() {
        resetRegion();
        resetZipcode();
        resetHostname();
        if (countryDropdown.val() === "all") {
            return;
        }
        $.ajax({
            url: "/Sort/Region",
            type: "POST",
            data: {
                auth: authDropdown.val(),
                useType: useTypeDropdown.val(),
                country: countryDropdown.val()
            },
            success: function(data) {
                const parsedData = JSON.parse(data);
                renderRegion(parsedData.region || []);
            },
            error: function() {
                console.error("Error fetching region data");
            }
        });
    });

    regionDropdown.on("change", function() {
        resetCity();
        resetZipcode();
        resetHostname();
        $.ajax({
            url: "/Sort/City",
            type: "POST",
            data: {
                auth: authDropdown.val(),
                useType: useTypeDropdown.val(),
                country: countryDropdown.val(),
                region: regionDropdown.val()
            },
            success: function(data) {
                const parsedData = JSON.parse(data);
                renderCity(parsedData.city || []);
            },
            error: function() {
                console.error("Error fetching city data");
            }
        });
    });

    blacklistDropdown.on("change", function() {
        resetZipcode();
        resetHostname();
    });

    // Registration checkbox handler
    $("#regContinue").attr("disabled", true);
    $("#user-form :checkbox").change(function() {
        if ($(this).is(":checked")) {
            $("#regContinue").attr("disabled", false);
        } else {
            $("#regContinue").attr("disabled", true);
        }
    });
});

// ============================================
// Render Functions for Socks Dropdowns
// ============================================
function renderCountryData(data) {
    const searchCountry = $("#search_country");
    let renderData = [];

    const totalCountry = data.reduce((total, row) => total + row.Fields.Value, 0);
    renderData.push(`<option value="all">All Country (${totalCountry})</option>`);

    data.forEach((row) => {
        renderData.push(
            `<option value="${row.Fields.country}">${row.Fields.country} (${row.Fields.Value})</option>`
        );
    });

    searchCountry.html(renderData.join(""));
}

function renderUseTypeData(data, isReload = false) {
    const searchUseType = $("#useType");
    let renderData = [];
    const oldSearchUseType = searchUseType.val();

    const totalUseType = data.reduce((total, row) => total + row.Fields.Value, 0);
    renderData.push(
        `<option value="all">All Use Type (${totalUseType})</option>`
    );

    data.forEach((row) => {
        const isSelected =
            oldSearchUseType === row.Fields.useType && !isReload ? "selected" : "";
        renderData.push(
            `<option value="${row.Fields.useType}" ${isSelected}>${row.Fields.useType} (${row.Fields.Value})</option>`
        );
    });

    searchUseType.html(renderData.join(""));
}

function renderBlacklist(data) {
    const blacklistDropdown = $("#search_blacklist");
    let renderData = [];

    const currentUseType = $("#useType").val();

    data.forEach((row) => {
        if (row.Fields.useType === currentUseType) {
            renderData.push(
                `<option value="yes">Yes (${row.Fields.Blacklist.yes || 0})</option>`
            );
            renderData.push(
                `<option value="no">No (${row.Fields.Blacklist.no || 0})</option>`
            );
        }
    });

    if (renderData.length === 0) {
        renderData.push(`<option value="all">All Blacklist</option>`);
        renderData.push(`<option value="yes">Yes</option>`);
        renderData.push(`<option value="no">No</option>`);
    }

    blacklistDropdown.html(renderData.join(""));
}

function renderRegion(data) {
    const searchRegion = $("#search_region");
    let renderData = [];

    const totalRegion = data.reduce((total, row) => total + row.Fields.Value, 0);
    renderData.push(`<option value="all">All Region (${totalRegion})</option>`);

    data.forEach((row) => {
        renderData.push(
            `<option value="${row.Fields.region}">${row.Fields.region} (${row.Fields.Value})</option>`
        );
    });
    searchRegion.html(renderData.join(""));
}

function renderCity(data) {
    const searchCity = $("#search_city");
    let renderData = [];

    const totalCity = data.reduce((total, row) => total + row.Fields.Value, 0);
    renderData.push(`<option value="all">All City (${totalCity})</option>`);

    data.forEach((row) => {
        renderData.push(
            `<option value="${row.Fields.city}">${row.Fields.city} (${row.Fields.Value})</option>`
        );
    });

    searchCity.html(renderData.join(""));
}

function resetCountry() {
    $("#search_country").html("");
    $("#search_region").html("");
    $("#search_city").html("");
    $("#search_country").html('<option value="all">All Country</option>');
    $("#search_region").html('<option value="all">All Region</option>');
    $("#search_city").html('<option value="all">All City</option>');
}

function resetRegion() {
    $("#search_region").html("");
    $("#search_city").html("");
    $("#search_region").html('<option value="all">All Region</option>');
    $("#search_city").html('<option value="all">All City</option>');
}

function resetCity() {
    $("#search_city").html('<option value="all">All City</option>');
}

function resetZipcode() {
    $("#search_zip").val("");
}

function resetHostname() {
    $("#search_host").val("");
}

// ============================================
// Bootstrap Modal Helpers (replacement for UIkit.modal)
// ============================================
function showModal(selector) {
    const modal = new bootstrap.Modal(document.querySelector(selector));
    modal.show();
}

function hideModal(selector) {
    const modalEl = document.querySelector(selector);
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) {
        modal.hide();
    }
}

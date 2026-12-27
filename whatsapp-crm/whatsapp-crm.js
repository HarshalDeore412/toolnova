(function () {
  "use strict";
  var Core = window.ToolNovaCrmCore;
  var STORAGE_KEY = "toolnova_whatsapp_crm_v1";
  var statuses = ["New","Draft Ready","Contacted","Interested","Follow-up","Converted","Not Interested"];
  var leads = [];
  var editingId = null;
  var storageAvailable = true;
  var form = document.getElementById("lead-form");
  var list = document.getElementById("lead-list");
  var search = document.getElementById("lead-search");
  var statusFilter = document.getElementById("status-filter");
  var messageTemplate = document.getElementById("message-template");
  var emailTemplate = document.getElementById("email-template");
  var emailSubjectTemplate = document.getElementById("email-subject-template");
  var emailDesign = document.getElementById("email-design");
  var emailPreview = document.getElementById("email-html-preview");
  var messageTemplatePreset = document.getElementById("message-template-preset");
  var emailTemplatePreset = document.getElementById("email-template-preset");
  var selectedEmailLeadIds = {};
  var currentPage = 1;
  var pageSize = 10;
  var pendingDeleteId = null;
  var confirmDeleteAll = false;
  var permission = document.getElementById("permission-confirmed");
  var statusMessage = document.getElementById("crm-status");
  var gmailAccessToken = null;
  var gmailTokenClient = null;
  var gmailClientIdInput = document.getElementById("gmail-client-id");
  var gmailConnectionStatus = document.getElementById("gmail-connection-status");
  var gmailClientId = "";
  try { gmailClientId = localStorage.getItem("toolnova_gmail_oauth_client_id") || ""; } catch (error) {}
  if (gmailClientIdInput) gmailClientIdInput.value = gmailClientId;
  var fields = ["name","business","phone","email","website","followUp","notes"];
  var messagePresets = {
    website: "Hello {{name}}, I am Harshal, an independent freelance website developer.\n\nI came across {{business}} and wanted to introduce my website development service. I build professional, mobile-friendly websites that help businesses explain their services and receive enquiries.\n\nWould you be open to discussing a website for your business?\n\nThank you,\nHarshal",
    short: "Hi {{name}}, I am Harshal, a freelance website developer. I came across {{business}} and wanted to ask if you would be interested in a professional website for your business.\n\nMy portfolio: https://harshaldeore412.github.io/PortFolio-website/\n\nRegards,\nHarshal",
    followup: "Hi {{name}}, I wanted to follow up on my earlier message about a website for {{business}}. If this is something you are considering, I would be happy to share how I could help.\n\nPortfolio: https://harshaldeore412.github.io/PortFolio-website/\n\nRegards,\nHarshal"
  };
  var emailPresets = {
    website: {subject:"A website idea for {{business}}", body:"Hi {{name}},\n\nI am Harshal, an independent freelance website developer. I came across {{business}} and wanted to share how a professional website could help your business build trust and receive enquiries.\n\nI can help with a mobile-friendly website, domain and hosting setup, and business email configuration.\n\nYou can see my work here: https://harshaldeore412.github.io/PortFolio-website/\n\nWould you be open to a conversation about a website for {{business}}?\n\nRegards,\nHarshal"},
    short: {subject:"Website development for {{business}}", body:"Hi {{name}},\n\nI am Harshal, an independent freelance website developer. I wanted to introduce my services and share my portfolio: https://harshaldeore412.github.io/PortFolio-website/\n\nWould you be open to discussing a website for {{business}}?\n\nRegards,\nHarshal"},
    followup: {subject:"Following up — {{business}} website", body:"Hi {{name}},\n\nI am following up on my earlier message about a website for {{business}}. If improving your online presence is a current priority, I would be happy to discuss your requirements and possible next steps.\n\nPortfolio: https://harshaldeore412.github.io/PortFolio-website/\n\nRegards,\nHarshal"}
  };

  function setGmailStatus(message, isError) {
    if (gmailConnectionStatus) {
      gmailConnectionStatus.textContent = message;
      gmailConnectionStatus.className = "crm-small" + (isError ? " is-error" : "");
    }
  }
  function requestGmailToken() {
    return new Promise(function (resolve, reject) {
      if (!gmailClientId) { reject(new Error("Enter and save your Google OAuth Client ID first.")); return; }
      if (!window.google || !google.accounts || !google.accounts.oauth2) { reject(new Error("Google sign-in did not load. Check your connection and reload the page.")); return; }
      gmailTokenClient = google.accounts.oauth2.initTokenClient({
        client_id: gmailClientId,
        scope: "https://www.googleapis.com/auth/gmail.compose",
        callback: function (response) {
          if (response && response.access_token) {
            gmailAccessToken = response.access_token;
            setGmailStatus("Connected to Google. Drafts will be saved in this Gmail account.", false);
            resolve(gmailAccessToken);
          } else {
            reject(new Error((response && response.error_description) || "Google authorization was not completed."));
          }
        },
        error_callback: function (error) {
          reject(new Error((error && error.message) || "Google sign-in was blocked or cancelled."));
        }
      });
      gmailTokenClient.requestAccessToken({prompt:"consent"});
    });
  }
  async function ensureGmailToken() {
    if (gmailAccessToken) return gmailAccessToken;
    return requestGmailToken();
  }
  async function createGmailDraft(lead) {
    var token = await ensureGmailToken();
    var subject = Core.interpolate(emailSubjectTemplate.value, lead);
    var plainText = Core.interpolate(emailTemplate.value, lead);
    var htmlBody = Core.renderEmailHtml(emailDesign.value, emailSubjectTemplate.value, emailTemplate.value, lead);
    var raw = Core.buildRawEmail(lead.email, subject, plainText, htmlBody);
    var response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/drafts", {
      method: "POST",
      headers: {"Authorization":"Bearer " + token,"Content-Type":"application/json"},
      body: JSON.stringify({message:{raw:raw}})
    });
    if (response.status === 401) {
      gmailAccessToken = null;
      setGmailStatus("Google authorization expired. Reconnect Gmail and retry the remaining leads.", true);
      throw new Error("Google authorization expired. Reconnect Gmail and retry.");
    }
    if (!response.ok) {
      var details = {};
      try { details = await response.json(); } catch (error) {}
      throw new Error((details.error && details.error.message) || ("Gmail could not create a draft (HTTP " + response.status + ")."));
    }
    return response.json();
  }
  async function prepareGmailDrafts(selected) {
    if (!selected.length) { announce("Select at least one lead with a valid email address.", true); return; }
    var created = 0, failed = [];
    var buttons = [document.getElementById("prepare-selected-email")];
    Array.prototype.forEach.call(list.querySelectorAll(".prepare-email"), function (button) { buttons.push(button); });
    buttons.forEach(function (button) { if (button) button.disabled = true; });
    try {
      await ensureGmailToken();
      for (var i = 0; i < selected.length; i += 1) {
        var lead = selected[i];
        try {
          await createGmailDraft(lead);
          lead.status = "Draft Ready";
          delete selectedEmailLeadIds[lead.id];
          created += 1;
          persist();
          render();
          announce("Created " + created + " of " + selected.length + " formatted Gmail drafts…");
        } catch (error) {
          failed.push(lead.name + ": " + error.message);
        }
      }
    } catch (error) {
      announce(error.message, true);
    } finally {
      render();
      if (created && !failed.length) announce("Successfully created " + created + " formatted HTML draft(s) in Gmail Drafts. Nothing was sent.");
      else if (created) announce("Created " + created + " draft(s). " + failed.length + " failed: " + failed.join(" | "), true);
      else if (failed.length) announce("No drafts were created. " + failed.join(" | "), true);
      buttons.forEach(function (button) { if (button) button.disabled = false; });
      updateBulkDraftControls();
    }
  }
  function previewLead() {
    return {name:"Alex",business:"Example Business",phone:"+61 400 000 000",website:"https://example.com"};
  }
  function renderEmailPreview() {
    if (!emailPreview) return;
    emailPreview.srcdoc = Core.renderEmailHtml(emailDesign.value, emailSubjectTemplate.value, emailTemplate.value, previewLead());
  }
  function copyHtmlEmail() {
    var markup = Core.renderEmailHtml(emailDesign.value, emailSubjectTemplate.value, emailTemplate.value);
    if (navigator.clipboard && navigator.clipboard.write && typeof ClipboardItem !== "undefined") {
      var item = new ClipboardItem({
        "text/html": new Blob([markup], {type:"text/html"}),
        "text/plain": new Blob([markup], {type:"text/plain"})
      });
      navigator.clipboard.write([item]).then(function () {
        announce("Reusable HTML email copied. Paste it into the body of your Gmail message.");
      }).catch(function () {
        announce("Clipboard access was blocked. Use Copy plain-text template or try again from a secure browser context.", true);
      });
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(markup).then(function () {
        announce("HTML source copied. Paste it into an HTML editor or email tool that accepts HTML source.");
      }).catch(function () { announce("Clipboard access was blocked. Select the HTML source manually.", true); });
    } else {
      announce("Rich HTML clipboard is unavailable in this browser. Try a current Chrome or Edge browser.", true);
    }
  }
  function announce(message, isError) {
    statusMessage.textContent = message;
    statusMessage.className = "crm-status" + (isError ? " is-error" : "");
  }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(leads)); storageAvailable = true; }
    catch (error) { storageAvailable = false; announce("Browser storage is unavailable or full. Export your leads before leaving this page.", true); }
  }
  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      leads = Array.isArray(saved) ? saved.filter(function (item) { return item && item.id && item.name && item.phone; }) : [];
    } catch (error) { leads = []; announce("Saved data could not be read. Import a backup CSV if you have one.", true); }
  }
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];
    });
  }
  function safeWebsite(value) {
    var candidate = String(value || "").trim();
    return /^https?:\/\//i.test(candidate) ? candidate : "";
  }
  function makeId() {
    return "lead-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2,8);
  }
  function updateCounts() {
    document.getElementById("count-total").textContent = leads.length;
    document.getElementById("count-followup").textContent = leads.filter(function (lead) { return lead.status === "Follow-up"; }).length;
    document.getElementById("count-interested").textContent = leads.filter(function (lead) { return lead.status === "Interested"; }).length;
    var clearButton = document.getElementById("delete-all-leads");
    if (clearButton) {
      clearButton.disabled = leads.length === 0;
      clearButton.textContent = (confirmDeleteAll ? "Confirm delete all (" : "Delete all leads (") + leads.length + ")";
      clearButton.classList.toggle("is-confirming", confirmDeleteAll);
    }
  }
  function statusOptions(current) {
    return statuses.map(function (status) {
      return '<option value="' + status + '"' + (status === current ? " selected" : "") + ">" + status + "</option>";
    }).join("");
  }
  function render() {
    var query = search.value.trim().toLowerCase();
    var selectedStatus = statusFilter.value;
    var visible = leads.filter(function (lead) {
      var haystack = [lead.name,lead.business,lead.phone,lead.email,lead.website,lead.notes].join(" ").toLowerCase();
      return (!query || haystack.indexOf(query) >= 0) && (!selectedStatus || lead.status === selectedStatus);
    });
    updateCounts();
    var pagination = document.getElementById("lead-pagination");
    var totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;
    if (!visible.length) {
      list.innerHTML = '<div class="crm-empty"><strong>No matching leads</strong><p>Add a contact or change your search/filter.</p></div>';
      if (pagination) pagination.hidden = true;
      updateBulkDraftControls();
      return;
    }
    var startIndex = (currentPage - 1) * pageSize;
    var pageLeads = visible.slice(startIndex, startIndex + pageSize);
    if (pagination) {
      pagination.hidden = visible.length <= pageSize && currentPage === 1;
      document.getElementById("lead-page-summary").textContent = "Showing " + (startIndex + 1) + "–" + Math.min(startIndex + pageSize, visible.length) + " of " + visible.length + " leads";
      document.getElementById("lead-page-prev").disabled = currentPage === 1;
      document.getElementById("lead-page-next").disabled = currentPage === totalPages;
      var numberHost = document.getElementById("lead-page-numbers");
      var firstPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
      var lastPage = Math.min(totalPages, firstPage + 4);
      numberHost.innerHTML = "";
      for (var pageNumber = firstPage; pageNumber <= lastPage; pageNumber += 1) {
        var pageButton = document.createElement("button");
        pageButton.type = "button";
        pageButton.className = "crm-page-number" + (pageNumber === currentPage ? " is-current" : "");
        pageButton.dataset.page = String(pageNumber);
        pageButton.textContent = String(pageNumber);
        pageButton.setAttribute("aria-label", "Page " + pageNumber);
        pageButton.setAttribute("aria-current", pageNumber === currentPage ? "page" : "false");
        numberHost.appendChild(pageButton);
      }
    }
    list.innerHTML = pageLeads.map(function (lead) {
      var business = lead.business ? '<span class="crm-business">' + escapeHtml(lead.business) + "</span>" : "";
      var safeUrl = safeWebsite(lead.website);
      var website = safeUrl ? '<a href="' + escapeHtml(safeUrl) + '" target="_blank" rel="noopener noreferrer">Website</a>' : '<span class="crm-muted">No website recorded</span>';
      var permissionLabel = lead.permissionConfirmed ? '<span class="crm-consent yes">Permission confirmed</span>' : '<span class="crm-consent">Permission not confirmed</span>';
      var canEmail = Core.isValidEmail(lead.email);
      return '<article class="lead-card" data-lead-id="' + escapeHtml(lead.id) + '">' +
        '<label class="lead-select-row"><input type="checkbox" class="lead-select-email" data-id="' + escapeHtml(lead.id) + '"' + (canEmail ? "" : " disabled") + (selectedEmailLeadIds[lead.id] ? " checked" : "") + '> <span>Select for email draft</span></label>' +
        '<div class="lead-main"><div><h3>' + escapeHtml(lead.name) + "</h3>" + business +
        '<p class="lead-contact">' + escapeHtml(lead.phone) + (lead.email ? " · " + escapeHtml(lead.email) : "") + "</p>" +
        '<p class="lead-meta">' + website + " · " + permissionLabel + (lead.followUp ? " · Follow-up: " + escapeHtml(lead.followUp) : "") + "</p></div>" +
        '<span class="lead-status"><select class="status-select" aria-label="Status for ' + escapeHtml(lead.name) + '">' + statusOptions(lead.status || "New") + "</select></span></div>" +
        (lead.notes ? '<p class="lead-notes">' + escapeHtml(lead.notes) + "</p>" : "") +
        '<div class="lead-actions"><button type="button" class="btn-primary prepare-message" data-id="' + escapeHtml(lead.id) + '"' + (lead.permissionConfirmed ? "" : " disabled title=\"Confirm permission before preparing a message\"") + '>Prepare WhatsApp draft</button>' +
        '<button type="button" class="btn-primary prepare-email" data-id="' + escapeHtml(lead.id) + '"' + (Core.isValidEmail(lead.email) ? "" : " disabled") + '>Prepare Email draft</button>' +
        '<button type="button" class="btn-secondary edit-lead" data-id="' + escapeHtml(lead.id) + '">Edit</button>' +
        '<button type="button" class="btn-quiet delete-lead' + (pendingDeleteId === lead.id ? ' is-confirming' : '') + '" data-id="' + escapeHtml(lead.id) + '">' + (pendingDeleteId === lead.id ? 'Confirm delete' : 'Delete') + '</button></div></article>';
    }).join("");
    updateBulkDraftControls();
  }
  function updateBulkDraftControls() {
    var selected = leads.filter(function (lead) { return !!selectedEmailLeadIds[lead.id] && Core.isValidEmail(lead.email); });
    var button = document.getElementById("prepare-selected-email");
    var selectAll = document.getElementById("select-all-email");
    if (button) {
      var batchCount = Math.min(selected.length, 10);
      button.disabled = batchCount === 0;
      button.textContent = (selected.length > 10 ? "Prepare next " : "Prepare ") + "email drafts (" + batchCount + ")";
    }
    if (selectAll) {
      var visibleChecks = Array.prototype.slice.call(list.querySelectorAll(".lead-select-email:not(:disabled)"));
      selectAll.checked = visibleChecks.length > 0 && visibleChecks.every(function (input) { return !!selectedEmailLeadIds[input.dataset.id]; });
      selectAll.indeterminate = visibleChecks.some(function (input) { return !!selectedEmailLeadIds[input.dataset.id]; }) && !selectAll.checked;
    }
  }
  function resetForm() {
    form.reset();
    editingId = null;
    document.getElementById("form-heading").textContent = "Add a lead";
    document.getElementById("save-lead").textContent = "Save lead";
    document.getElementById("cancel-edit").hidden = true;
  }
  function setForm(lead) {
    fields.forEach(function (key) { form.elements[key].value = lead[key] || ""; });
    permission.checked = !!lead.permissionConfirmed;
    editingId = lead.id;
    document.getElementById("form-heading").textContent = "Edit lead";
    document.getElementById("save-lead").textContent = "Update lead";
    document.getElementById("cancel-edit").hidden = false;
    form.scrollIntoView({behavior:"smooth",block:"start"});
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var lead = {};
    fields.forEach(function (key) { lead[key] = form.elements[key].value.trim(); });
    lead.phone = Core.normalizePhone(lead.phone);
    if (!lead.name || !Core.isValidPhone(lead.phone)) { announce("Enter a contact name and a valid international phone number (8–15 digits, including country code).", true); return; }
    if (Core.isDuplicate(leads, lead.phone, editingId)) { announce("That phone number is already in your CRM. Edit the existing contact instead.", true); return; }
    lead.permissionConfirmed = permission.checked;
    if (editingId) {
      var existing = leads.find(function (item) { return item.id === editingId; });
      lead.id = editingId;
      lead.status = existing ? existing.status : "New";
      leads = leads.map(function (item) { return item.id === editingId ? lead : item; });
      announce("Lead updated.");
    } else {
      lead.id = makeId();
      lead.status = "New";
      leads.unshift(lead);
      currentPage = 1;
      announce("Lead saved on this browser.");
    }
    persist(); resetForm(); render();
  });
  document.getElementById("cancel-edit").addEventListener("click", resetForm);
  document.getElementById("clear-form").addEventListener("click", resetForm);
  search.addEventListener("input", function () { currentPage = 1; render(); });
  statusFilter.addEventListener("change", function () { currentPage = 1; render(); });
  document.getElementById("lead-page-size").addEventListener("change", function (event) {
    pageSize = Math.max(1, Number(event.target.value) || 10);
    currentPage = 1;
    render();
  });
  document.getElementById("lead-page-prev").addEventListener("click", function () {
    if (currentPage > 1) { currentPage -= 1; render(); }
  });
  document.getElementById("lead-page-next").addEventListener("click", function () {
    var count = leads.filter(function (lead) {
      var q = search.value.trim().toLowerCase();
      var haystack = [lead.name,lead.business,lead.phone,lead.email,lead.website,lead.notes].join(" ").toLowerCase();
      return (!q || haystack.indexOf(q) >= 0) && (!statusFilter.value || lead.status === statusFilter.value);
    }).length;
    if (currentPage < Math.ceil(count / pageSize)) { currentPage += 1; render(); }
  });
  document.getElementById("lead-page-numbers").addEventListener("click", function (event) {
    var button = event.target.closest("button[data-page]");
    if (!button) return;
    currentPage = Number(button.dataset.page) || 1;
    render();
  });
  list.addEventListener("change", function (event) {
    if (event.target.matches(".lead-select-email")) {
      if (event.target.checked) selectedEmailLeadIds[event.target.dataset.id] = true;
      else delete selectedEmailLeadIds[event.target.dataset.id];
      updateBulkDraftControls();
      return;
    }
    if (!event.target.matches(".status-select")) return;
    var card = event.target.closest("[data-lead-id]");
    var lead = leads.find(function (item) { return item.id === card.dataset.leadId; });
    if (lead) { lead.status = event.target.value; persist(); render(); announce("Lead status updated."); }
  });
  document.getElementById("select-all-email").addEventListener("change", function (event) {
    Array.prototype.forEach.call(list.querySelectorAll(".lead-card"), function (card) {
      var checkbox = card.querySelector(".lead-select-email");
      if (!checkbox || checkbox.disabled) return;
      if (event.target.checked) selectedEmailLeadIds[checkbox.dataset.id] = true;
      else delete selectedEmailLeadIds[checkbox.dataset.id];
    });
    render();
  });
  document.getElementById("prepare-selected-email").addEventListener("click", function () {
    var selected = leads.filter(function (lead) { return !!selectedEmailLeadIds[lead.id] && Core.isValidEmail(lead.email); }).slice(0, 10);
    prepareGmailDrafts(selected);
  });
  list.addEventListener("click", function (event) {
    var button = event.target.closest("button[data-id]");
    if (!button) return;
    var lead = leads.find(function (item) { return item.id === button.dataset.id; });
    if (!lead) return;
    if (button.classList.contains("edit-lead")) { setForm(lead); return; }
    if (button.classList.contains("delete-lead")) {
      if (pendingDeleteId !== lead.id) {
        pendingDeleteId = lead.id;
        button.textContent = "Confirm delete";
        button.classList.add("is-confirming");
        announce("Click Confirm delete to permanently remove " + lead.name + ".");
        return;
      }
      leads = leads.filter(function (item) { return item.id !== lead.id; });
      delete selectedEmailLeadIds[lead.id];
      pendingDeleteId = null;
      persist(); render(); announce("Lead deleted from this browser.");
      return;
    }
    if (button.classList.contains("prepare-email")) {
      if (!Core.isValidEmail(lead.email)) { announce("Add a valid email address to this lead before preparing an email draft.", true); return; }
      prepareGmailDrafts([lead]);
      return;
    }
    if (button.classList.contains("prepare-message")) {
      if (!lead.permissionConfirmed) { announce("Confirm that you have permission to contact this person before preparing a WhatsApp draft.", true); return; }
      var text = Core.interpolate(messageTemplate.value, lead);
      try {
        var url = Core.makeWhatsAppUrl(lead.phone, text);
        var opened = window.open(url, "_blank");
        if (!opened) { announce("Your browser blocked the WhatsApp tab. Allow pop-ups and try again.", true); return; }
        opened.opener = null;
        lead.status = "Draft Ready";
        persist(); render();
        announce("WhatsApp opened with a draft. Nothing was sent; review it and tap Send in WhatsApp.");
      } catch (error) { announce(error.message, true); }
    }
  });
  document.getElementById("export-csv").addEventListener("click", function () {
    var blob = new Blob([Core.serializeCSV(leads)], {type:"text/csv;charset=utf-8"});
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement("a");
    anchor.href = url; anchor.download = "toolnova-whatsapp-crm-leads.csv";
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
    announce("CSV backup exported. Keep it somewhere private.");
  });
  document.getElementById("delete-all-leads").addEventListener("click", function (event) {
    if (!leads.length) return;
    var button = event.currentTarget;
    if (!confirmDeleteAll) {
      confirmDeleteAll = true;
      button.textContent = "Confirm delete all (" + leads.length + ")";
      button.classList.add("is-confirming");
      announce("Click Confirm delete all to permanently remove every lead. Export a CSV backup first if needed.");
      return;
    }
    var count = leads.length;
    leads = [];
    selectedEmailLeadIds = {};
    pendingDeleteId = null;
    confirmDeleteAll = false;
    currentPage = 1;
    resetForm();
    persist();
    render();
    announce("Deleted all " + count + " leads from this browser. Gmail drafts already created are not affected.");
  });
  document.getElementById("import-file").addEventListener("change", function (event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var imported = Core.importCSV(reader.result);
        var added = 0, duplicates = 0;
        imported.forEach(function (lead) {
          if (Core.isDuplicate(leads, lead.phone)) { duplicates += 1; return; }
          lead.id = makeId();
          if (statuses.indexOf(lead.status) < 0) lead.status = "New";
          lead.permissionConfirmed = !!lead.permissionConfirmed;
          leads.push(lead); added += 1;
        });
        currentPage = 1;
        persist(); render();
        announce("Imported " + added + " leads. Skipped " + duplicates + " duplicate phone numbers.");
      } catch (error) { announce("Could not import CSV: " + error.message, true); }
      event.target.value = "";
    };
    reader.onerror = function () { announce("The selected CSV file could not be read.", true); };
    reader.readAsText(file);
  });
  document.getElementById("copy-template").addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(messageTemplate.value).then(function () { announce("Message template copied."); }).catch(function () { announce("Clipboard access was blocked. Select and copy the template manually.", true); });
    } else { messageTemplate.select(); announce("Select the template and copy it manually."); }
  });
  messageTemplatePreset.addEventListener("change", function () {
    if (messagePresets[messageTemplatePreset.value]) messageTemplate.value = messagePresets[messageTemplatePreset.value];
  });
  emailTemplatePreset.addEventListener("change", function () {
    var preset = emailPresets[emailTemplatePreset.value];
    if (!preset) return;
    emailSubjectTemplate.value = preset.subject;
    emailTemplate.value = preset.body;
    renderEmailPreview();
  });
  messageTemplate.addEventListener("input", function () { messageTemplatePreset.value = "custom"; });
  emailTemplate.addEventListener("input", function () { emailTemplatePreset.value = "custom"; renderEmailPreview(); });
  emailSubjectTemplate.addEventListener("input", function () { emailTemplatePreset.value = "custom"; renderEmailPreview(); });
  emailDesign.addEventListener("change", renderEmailPreview);
  emailSubjectTemplate.addEventListener("input", renderEmailPreview);
  emailTemplate.addEventListener("input", renderEmailPreview);
  document.getElementById("save-gmail-client").addEventListener("click", function () {
    var value = gmailClientIdInput.value.trim();
    if (!/^[0-9]+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(value)) {
      setGmailStatus("Enter a valid Google OAuth Web application Client ID.", true); return;
    }
    gmailClientId = value;
    try { localStorage.setItem("toolnova_gmail_oauth_client_id", value); } catch (error) {}
    gmailAccessToken = null;
    setGmailStatus("Client ID saved in this browser. Click Connect Google account to authorize Gmail drafts.", false);
  });
  document.getElementById("connect-gmail").addEventListener("click", function () {
    gmailClientId = gmailClientIdInput.value.trim();
    try { localStorage.setItem("toolnova_gmail_oauth_client_id", gmailClientId); } catch (error) {}
    setGmailStatus("Waiting for Google authorization…", false);
    requestGmailToken().catch(function (error) { setGmailStatus(error.message, true); });
  });
  document.getElementById("disconnect-gmail").addEventListener("click", function () {
    if (gmailAccessToken && window.google && google.accounts && google.accounts.oauth2) {
      google.accounts.oauth2.revoke(gmailAccessToken, function () {});
    }
    gmailAccessToken = null;
    setGmailStatus("Disconnected. The saved Client ID remains on this browser.", false);
  });
  document.getElementById("copy-email-html").addEventListener("click", copyHtmlEmail);
  document.getElementById("copy-email-template").addEventListener("click", function () {
    var content = "Subject: " + emailSubjectTemplate.value + "\n\n" + emailTemplate.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(content).then(function () { announce("Email subject and template copied."); }).catch(function () { announce("Clipboard access was blocked. Select and copy the email template manually.", true); });
    } else { emailTemplate.select(); announce("Select the email message and copy it manually."); }
  });
  document.getElementById("download-sample").addEventListener("click", function () {
    var sample = "name,business,phone,email,website,status,followUp,notes,permissionConfirmed\r\nAlex,Example Studio,+14155550123,,,,New,,,false\r\n";
    var blob = new Blob([sample], {type:"text/csv;charset=utf-8"});
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement("a"); anchor.href = url; anchor.download = "toolnova-crm-import-template.csv";
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
  });
  load(); render(); renderEmailPreview();
  if (!storageAvailable) announce("Browser storage is unavailable. Your changes may not persist.", true);
})();

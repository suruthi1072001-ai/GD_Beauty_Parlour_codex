(function(){
  'use strict';
  window.gdBeautyBookingTranslations = window.gdBeautyResources.bookingTranslations;
  var form=document.getElementById('appointmentForm');
  if(!form)return;

  var validationCopy = window.gdBeautyResources.validationCopy;
  function selectedLanguage(){try{return localStorage.getItem('gdBeautyLanguage')||'en';}catch(ignore){return 'en';}}
  function errorSlot(field){
    var container=field.closest('.booking-field');
    var slot=container.querySelector('.booking-field-error');
    if(!slot){slot=document.createElement('small');slot.className='booking-field-error';slot.setAttribute('role','alert');slot.setAttribute('aria-live','polite');container.appendChild(slot);}
    return slot;
  }
  function setFieldError(field,errorKey){
    var language=selectedLanguage();
    var copy=validationCopy[language]||validationCopy.en;
    field.dataset.validationError=errorKey;
    errorSlot(field).textContent=copy[errorKey];
    field.setAttribute('aria-invalid','true');
    field.classList.add('has-error');
  }
  function clearFieldError(field){
    var slot=field.closest('.booking-field').querySelector('.booking-field-error');
    if(slot)slot.textContent='';
    delete field.dataset.validationError;
    field.removeAttribute('aria-invalid');
    field.classList.remove('has-error');
  }

  var serviceField=document.getElementById('guestService');
  var serviceDetailField=document.getElementById('guestServiceDetail');
  var nameField=document.getElementById('guestName');
  var phoneField=document.getElementById('guestPhone');
  var timeField=document.getElementById('guestTime');
  [serviceField,timeField].forEach(function(select){
    Array.from(select.options).forEach(function(option){option.dataset.english=option.textContent.trim();});
  });
  var serviceNamesForWhatsApp = window.gdBeautyResources.serviceNamesForWhatsApp;
  var serviceTranslations = window.gdBeautyResources.extraTranslations || {};
  function translatedServiceName(language,name){
    return (serviceNamesForWhatsApp[language]||{})[name]||(serviceTranslations[language]||{})[name]||name;
  }
  var bookingServiceDetails = window.gdBeautyResources.bookingServiceDetails || {};
  function updateServiceDetails(keepSelection){
    var previous=keepSelection?serviceDetailField.value:'';
    var category=serviceField.options[serviceField.selectedIndex];
    var categoryEnglish=category&&category.dataset.english||category&&category.textContent.trim();
    var details=bookingServiceDetails[categoryEnglish]||[];
    var language=selectedLanguage();
    serviceDetailField.innerHTML='';
    var placeholder=document.createElement('option');
    placeholder.value='';placeholder.disabled=true;placeholder.selected=true;
    placeholder.textContent=categoryEnglish?({ta:'விவரத்தைத் தேர்ந்தெடுக்கவும்',hi:'विवरण चुनें'}[language]||'Select a service detail'):({ta:'முதலில் சேவையைத் தேர்ந்தெடுக்கவும்',hi:'पहले सेवा चुनें'}[language]||'Select a service first');
    serviceDetailField.appendChild(placeholder);
    details.forEach(function(detail){
      var option=document.createElement('option');
      option.value=detail;option.dataset.english=detail;
      option.textContent=translatedServiceName(language,detail);
      serviceDetailField.appendChild(option);
    });
    serviceDetailField.disabled=!details.length;
    if(previous&&details.indexOf(previous)!==-1)serviceDetailField.value=previous;
  }
  serviceField.addEventListener('change',function(){updateServiceDetails(false);clearFieldError(serviceDetailField);});
  document.addEventListener('gdBeautyLanguageChanged',function(){
    updateServiceDetails(true);
    [nameField,phoneField,serviceField,serviceDetailField,timeField].forEach(function(field){
      if(field.dataset.validationError)setFieldError(field,field.dataset.validationError);
    });
  });
  [nameField,phoneField,serviceField,serviceDetailField,timeField].forEach(function(field){
    field.addEventListener(field.tagName==='SELECT'?'change':'input',function(){clearFieldError(field);});
  });
  var requestedService=new URLSearchParams(window.location.search).get('service');
  if(requestedService&&serviceField){
    Array.from(serviceField.options).forEach(function(option){
      if(option.text.toLowerCase()===requestedService.toLowerCase())serviceField.value=option.value;
    });
  }
  updateServiceDetails(false);

  form.addEventListener('submit',function(event){
    event.preventDefault();
    var error=document.getElementById('bookingError');
    error.textContent='';
    var name=nameField.value.trim();
    var mobile=phoneField.value.replace(/\D/g,'');
    var firstInvalid=null;
    if(!name){setFieldError(nameField,'name');firstInvalid=nameField;}
    else if(name.length<2){setFieldError(nameField,'nameShort');firstInvalid=nameField;}
    if(!mobile){setFieldError(phoneField,'phone');if(!firstInvalid)firstInvalid=phoneField;}
    else if(!/^[6-9]\d{9}$/.test(mobile)){setFieldError(phoneField,'phoneInvalid');if(!firstInvalid)firstInvalid=phoneField;}
    if(!serviceField.value){setFieldError(serviceField,'service');if(!firstInvalid)firstInvalid=serviceField;}
    if(!serviceDetailField.value){setFieldError(serviceDetailField,'serviceDetail');if(!firstInvalid)firstInvalid=serviceDetailField;}
    if(!timeField.value){setFieldError(timeField,'time');if(!firstInvalid)firstInvalid=timeField;}
    if(firstInvalid){firstInvalid.focus();return;}
    var serviceOption=serviceField.options[serviceField.selectedIndex];
    var timeOption=timeField.options[timeField.selectedIndex];
    var note=document.getElementById('guestNote').value.trim();
    var language='en';
    try{language=localStorage.getItem('gdBeautyLanguage')||'en';}catch(ignore){}
    var serviceEnglish=serviceOption.dataset.english||serviceOption.textContent.trim();
    var serviceDetailOption=serviceDetailField.options[serviceDetailField.selectedIndex];
    var serviceDetailEnglish=serviceDetailOption.dataset.english||serviceDetailOption.textContent.trim();
    var timeEnglish=timeOption.dataset.english||timeOption.textContent.trim();
    var service=translatedServiceName(language,serviceEnglish);
    var serviceDetail=translatedServiceName(language,serviceDetailEnglish);
    var preferredTime=language==='ta'?({ 'Any convenient time':'உங்களுக்கு வசதியான எந்த நேரமும்','Morning':'காலை','Afternoon':'பிற்பகல்','Evening':'மாலை'}[timeEnglish]||timeEnglish):language==='hi'?({'Any convenient time':'आपके लिए सुविधाजनक कोई भी समय','Morning':'सुबह','Afternoon':'दोपहर','Evening':'शाम'}[timeEnglish]||timeEnglish):timeEnglish;
    var messageCopy = window.gdBeautyResources.appointmentMessages[language] || window.gdBeautyResources.appointmentMessages.en;
    var message=[
      messageCopy.hello,
      '',
      messageCopy.name+': '+name,
      messageCopy.mobile+': +91 '+mobile,
      messageCopy.service+': '+service,
      (language==='ta'?'சேவை விவரம்':language==='hi'?'सेवा विवरण':'Service details')+': '+serviceDetail,
      messageCopy.time+': '+preferredTime
    ];
    try{
      var selectedCart=JSON.parse(localStorage.getItem('gdBeautyCart')||'[]');
      if(selectedCart.length){
        var cartTotal=0;
        var cartLines=selectedCart.map(function(item){var lineTotal=(Number(item.price)||0)*(Number(item.quantity)||0);cartTotal+=lineTotal;return '• '+item.name+' × '+item.quantity+' — ₹'+lineTotal.toLocaleString('en-IN');});
        message.push('',language==='ta'?'தேர்ந்தெடுத்த சேவைகள்:':language==='hi'?'चुनी हुई सेवाएँ:':'Selected services:',cartLines.join('\n'),(language==='ta'?'மதிப்பிடப்பட்ட மொத்தம்: ':language==='hi'?'अनुमानित कुल: ':'Estimated total: ')+'₹'+cartTotal.toLocaleString('en-IN'));
      }
    }catch(ignore){}
    if(note)message.push(messageCopy.note+': '+note);
    message.push('',messageCopy.please);

    var url='https://wa.me/919043121703?text='+encodeURIComponent(message.join('\n'));
    var chat=window.open(url,'_blank');
    if(chat){
      try{chat.opener=null;}catch(ignore){}
      window.setTimeout(function(){window.location.replace('index.html?booking=whatsapp');},700);
    }else{
      error.textContent=messageCopy.popup;
    }
  });
}());



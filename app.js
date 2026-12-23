(function(){
  'use strict';
  var languageResources = window.gdBeautyResources || {};
  var serviceNames = languageResources.serviceNames || {};
  var textTranslations = languageResources.textTranslations || {};
  var extraTranslations = languageResources.extraTranslations || {};
  angular.module('gdBeautyApp', [])
    .controller('SalonController', function($timeout){
      var vm=this;
      /* translations loaded from resources/translations.js */
      /* translations loaded from resources/translations.js */
      /* translations loaded from resources/translations.js */
      var bookingTranslations=window.gdBeautyBookingTranslations||{};
      Object.keys(bookingTranslations).forEach(function(code){extraTranslations[code]=extraTranslations[code]||{};Object.assign(extraTranslations[code],bookingTranslations[code]);});
      
      
      
      
      
      
      
            vm.languages=[{code:'en',native:'English',label:'English'},{code:'ta',native:'தமிழ்',label:'Tamil'},{code:'hi',native:'हिन्दी',label:'Hindi'}];
      
      
      
            
            
            
            
            vm.languageMenuOpen=false;
      vm.openLanguageMenu=function(){vm.languageMenuOpen=true;};vm.toggleLanguageMenu=function(){vm.languageMenuOpen=!vm.languageMenuOpen;};
      vm.closeLanguageMenu=function(){vm.languageMenuOpen=false;};
      vm.languageLabel=function(){var active=vm.languages.filter(function(language){return language.code===vm.language;})[0];return active?active.native:'English';};
      vm.language='en';try{vm.language=localStorage.getItem('gdBeautyLanguage')||'en';}catch(e){}
      vm.setLanguage=function(language){vm.language=language||'en';vm.languageMenuOpen=false;try{localStorage.setItem('gdBeautyLanguage',vm.language);}catch(e){}document.documentElement.lang=vm.language==='ta'?'ta':(vm.language==='hi'?'hi':'en');updateWhatsAppUrl();document.dispatchEvent(new CustomEvent('gdBeautyLanguageChanged',{detail:{language:vm.language}}));$timeout(applyLanguage,0);};
      function applyLanguage(){
        var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),node;
        while((node=walker.nextNode())){if(node.parentElement&&(node.parentElement.closest('.language-picker')||node.parentElement.closest('.booking-field-error')))continue;if(typeof node.__gdEnglish==='undefined'){node.__gdEnglish=node.nodeValue;}var original=node.__gdEnglish,trimmed=original.trim(),translated=(textTranslations[vm.language]||{})[trimmed]||(extraTranslations[vm.language]||{})[trimmed]||((window.gdBeautyResources.serviceNamesForWhatsApp||{})[vm.language]||{})[trimmed]||trimmed,start=original.indexOf(trimmed),end=start+trimmed.length;if(vm.language==="ta")translated=translated.replace(/WhatsApp/g,"வாட்ஸ்அப்");else if(vm.language==="hi")translated=translated.replace(/WhatsApp/g,"व्हाट्सऐप");node.nodeValue=original.slice(0,start)+translated+original.slice(end);}
        var titleNode=document.querySelector('title');if(titleNode){if(typeof titleNode.__gdEnglish==='undefined')titleNode.__gdEnglish=titleNode.textContent;var baseTitle=titleNode.__gdEnglish;titleNode.textContent=(textTranslations[vm.language]||{})[baseTitle]||(extraTranslations[vm.language]||{})[baseTitle]||baseTitle;}
        vm.services.forEach(function(service){service.name=serviceNames[vm.language]&&serviceNames[vm.language][service.englishName]||service.englishName;service.description=(textTranslations[vm.language]||{})[service.englishDescription]||(extraTranslations[vm.language]||{})[service.englishDescription]||service.englishDescription;});
        document.querySelectorAll('[data-translate-placeholder]').forEach(function(input){var key=input.getAttribute('data-translate-placeholder'),primary=(textTranslations[vm.language]||{})[key],extra=(extraTranslations[vm.language]||{})[key];input.placeholder=primary||extra||key;});
        document.documentElement.classList.remove('language-loading');
      }
      var phone='919043121703';
      vm.phoneUrl='tel:+91-90431-21703';
      var directChatMessages = window.gdBeautyResources.directChatMessages || {en:'Hello GD Beauty Queen! I would love to know more about your services and book an appointment.'};
      function updateWhatsAppUrl(){var message=directChatMessages[vm.language]||directChatMessages.en;vm.whatsappUrl='https://wa.me/'+phone+'?text='+encodeURIComponent(message);}
      var serviceChatMessages = window.gdBeautyResources.serviceChatMessages || {en:'Hello GD Beauty Queen! I would like to know more about {service} and book an appointment.'};
      vm.serviceWhatsAppUrl=function(service){var names=serviceNames[vm.language]||{},serviceName=names[service.englishName]||service.englishName,message=(serviceChatMessages[vm.language]||serviceChatMessages.en).replace('{service}',serviceName);return 'https://wa.me/'+phone+'?text='+encodeURIComponent(message);};
      vm.services=[
        {name:'Facial & Skin Care',englishName:'Facial & Skin Care',description:'A fresh, radiant glow with a little time just for you.',englishDescription:'A fresh, radiant glow with a little time just for you.',icon:'bi-stars',image:'assets/Facial.png'},
        {name:'Hair Cutting & Styling',englishName:'Hair Cutting & Styling',description:'A lovely new shape, styled to feel like you.',englishDescription:'A lovely new shape, styled to feel like you.',icon:'bi-scissors',image:'assets/Hair.png'},
        {name:'Bridal Makeup',englishName:'Bridal Makeup',description:'Feel every bit as beautiful as this day deserves.',englishDescription:'Feel every bit as beautiful as this day deserves.',icon:'bi-gem',image:'assets/Bridal.png'},
        {name:'Party Makeup',englishName:'Party Makeup',description:'A polished, celebration-ready look for your moment.',englishDescription:'A polished, celebration-ready look for your moment.',icon:'bi-magic',image:'assets/Party.png'},
        {name:'Hair Spa & Treatment',englishName:'Hair Spa & Treatment',description:'Give your hair a little extra care and softness.',englishDescription:'Give your hair a little extra care and softness.',icon:'bi-droplet-half',image:'assets/Hair_Spa.png'},
        {name:'Manicure & Pedicure',englishName:'Manicure & Pedicure',description:'A graceful finish, from fingertips to toes.',englishDescription:'A graceful finish, from fingertips to toes.',icon:'bi-hand-thumbs-up',image:'assets/Manicure_Pedicure.png'},
        {name:'Eyebrow Threading',englishName:'Eyebrow Threading',description:'A gentle tidy-up that frames your features.',englishDescription:'A gentle tidy-up that frames your features.',icon:'bi-eye',image:'assets/Eyebrow.png'},
        {name:'Waxing & Beauty Care',englishName:'Waxing & Beauty Care',description:'Feel smooth, refreshed and cared for.',englishDescription:'Feel smooth, refreshed and cared for.',icon:'bi-flower1',image:'assets/Waxing.png'},
        {name:'Saree Draping',englishName:'Saree Draping',description:'An elegant drape for weddings and celebrations.',englishDescription:'An elegant drape for weddings and celebrations.',icon:'bi-person-dress',image:'assets/Saree.png'},
        {name:'Mehndi Designs',englishName:'Mehndi Designs',description:'Beautiful henna details for the moments you keep.',englishDescription:'Beautiful henna details for the moments you keep.',icon:'bi-heart',image:'assets/Mehndi.png'}
      ];
      vm.setLanguage(vm.language);
      $timeout(function(){vm.ready=true;},60);
    });
  document.addEventListener('DOMContentLoaded',function(){
    var cards=document.querySelectorAll('[data-tilt]');
    cards.forEach(function(card){
      card.addEventListener('pointermove',function(event){
        if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||event.pointerType==='touch')return;
        var box=card.getBoundingClientRect();
        var x=(event.clientX-box.left)/box.width-.5;
        var y=(event.clientY-box.top)/box.height-.5;
        card.style.animationPlayState='paused';
        card.style.transform='rotateY('+(-9+x*9)+'deg) rotateX('+(4-y*8)+'deg) translateY(-5px)';
      });
      card.addEventListener('pointerleave',function(){card.style.animationPlayState='running';card.style.transform='';});
    });
  });
}());







    // =========================================================================
    // 1. BENGALI NUMBER CONVERTER & UTILITIES
    // =========================================================================
    const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const bnOptionLabels = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ'];

    function toBn(num) {
      if (num === null || num === undefined) return '';
      return num.toString().replace(/\d/g, (d) => bnDigits[parseInt(d, 10)]);
    }

    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    // Toast Notification Helper (Replaces alert)
    function showToast(message, type = 'info') {
      const container = document.getElementById('toastContainer');
      if(container){
        // Keep notifications above fullscreen profile panels and outside transformed ancestors.
        if(container.parentElement!==document.body)document.body.appendChild(container);
        container.style.setProperty('z-index','2147483000','important');container.style.setProperty('position','fixed','important');container.style.setProperty('top','max(12px, env(safe-area-inset-top))','important');container.style.setProperty('bottom','auto','important');container.style.setProperty('left','12px','important');container.style.setProperty('right','12px','important');container.style.setProperty('max-width','560px','important');container.style.setProperty('margin','0 auto','important');container.style.setProperty('pointer-events','none','important');
      }
      const toast = document.createElement('div');
      const styles = {
        success: 'bg-emerald-600 text-white border-emerald-700',
        error: 'bg-rose-600 text-white border-rose-700',
        warning: 'bg-amber-500 text-white border-amber-600',
        info: 'bg-slate-800 text-white border-slate-900',
      };
      const icons = {
        success: 'fa-circle-check',
        error: 'fa-circle-exclamation',
        warning: 'fa-triangle-exclamation',
        info: 'fa-circle-info',
      };

      toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all duration-300 translate-y-2 opacity-0 ${styles[type] || styles.info}`;
      toast.innerHTML = `
        <i class="fa-solid ${icons[type] || icons.info} text-base shrink-0"></i>
        <span class="flex-1 leading-snug">${escapeHtml(message)}</span>
      `;
      container.appendChild(toast);

      requestAnimationFrame(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
      });

      setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, 3800);
    }

    // Custom Confirmation Dialog Helper (Replaces confirm)
    let confirmCallback = null;
    function showConfirm(title, message, onConfirm) {
      const modal = document.getElementById('confirmModal');
      // A modal inside a fullscreen/profile container can be clipped or hidden by its parent.
      // Move it directly under body so it is immediately visible on the active page.
      if(modal && modal.parentElement!==document.body)document.body.appendChild(modal);
      document.getElementById('confirmTitle').textContent = title;
      document.getElementById('confirmMessage').textContent = message;
      confirmCallback = onConfirm;
      modal.style.setProperty('position','fixed','important');
      modal.style.setProperty('inset','0','important');
      modal.style.setProperty('z-index','2147483001','important');
      modal.style.setProperty('display','flex','important');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeConfirmModal() {
      const modal = document.getElementById('confirmModal');
      if (!modal) return;
      // Clear the !important inline styles applied by showConfirm; otherwise
      // the inline display:flex overrides the Tailwind hidden class.
      modal.style.removeProperty('display');
      modal.style.removeProperty('position');
      modal.style.removeProperty('inset');
      modal.style.removeProperty('z-index');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      confirmCallback = null;
    }

    document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirmModal);
    document.getElementById('confirmOkBtn').addEventListener('click', () => {
      const callback = confirmCallback;
      closeConfirmModal();
      if (callback) callback();
    });

    function toggleFormatModal(show) {
      const modal = document.getElementById('formatModal');
      if (show) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      } else {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    }

    function downloadSampleTxt() {
      const content = document.getElementById('sampleTxtContent').textContent;
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'বাংলা_সাহিত্য_নমুনা.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('নমুনা .txt ফাইল ডাউনলোড শুরু হয়েছে!', 'success');
    }

    // =========================================================================
    // 2. DEFAULT DEMO QUESTION BANK (বাংলা, ইংরেজি, গণিত, সাধারণ জ্ঞান, বিজ্ঞান)
    // =========================================================================
    const DEMO_QUESTION_BANK = {
      isDemo: true,
      sourceName: 'নমুনা প্রশ্নব্যাংক (বিসিএস ও প্রতিযোগিতামূলক পরীক্ষা)',
      subjects: {
        'বাংলা': {
          topics: {
            'বাংলা সাহিত্য': [
              {
                id: 'bn-1',
                examNote: '৯টি পরীক্ষায়',
                question: 'চন্দ্রাবতী কি?',
                options: ['নাটক', 'কাব্য', 'পদাবলি', 'পালাগান'],
                answerIndex: 3,
                explanation: '‘চন্দ্রাবতী’ মৈমনসিংহ গীতিকার একটি পালাগান — রচয়িতা নয়ানচাঁদ ঘোষ; এর নায়িকা মধ্যযুগের কবি চন্দ্রাবতী নিজেই।',
                explanationPoints: [
                  { type: 'correct', text: '‘চন্দ্রাবতী’ মৈমনসিংহ গীতিকার একটি পালাগান — রচয়িতা নয়ানচাঁদ ঘোষ; এর নায়িকা মধ্যযুগের কবি চন্দ্রাবতী নিজেই।' },
                  { type: 'wrong', text: 'নাটক — মৈমনসিংহ গীতিকার পালা গায়েনরা গেয়ে শোনাতেন, মঞ্চের নাটক নয়।' },
                  { type: 'wrong', text: 'কাব্য — পালাগানও পদ্যে লেখা, তবে এর পরিচয় ‘গীতিকা’ বা পালা; আলাদা কাব্যগ্রন্থ নয়।' },
                  { type: 'wrong', text: 'পদাবলি — পদাবলি হলো রাধা-কৃষ্ণ বা শাক্ত বিষয়ের ছোট গীতিকবিতা; চন্দ্রাবতী এক কাহিনির পালা।' }
                ],
                footerNote: 'উত্তরে ভুল মনে হচ্ছে? জানান'
              },
              {
                id: 'bn-2',
                examNote: '৬টি পরীক্ষায়',
                question: 'বাংলা ভাষার প্রথম কবিতা সংকলন কোনটি?',
                options: ['চর্যাপদ', 'বৈষ্ণব পদাবলি', 'ঐতরেয় আরণ্যক', 'দোহাকোষ'],
                answerIndex: 0,
                explanation: 'চর্যাপদ বাংলা ভাষার প্রথম কবিতা (গান) সংকলন — প্রাচীন যুগের বৌদ্ধ সহজিয়া সাধকদের পদ এক পুঁথিতে সংকলিত; ১৯০৭ সালে নেপাল থেকে পাওয়া।',
                explanationPoints: [
                  { type: 'correct', text: 'চর্যাপদ বাংলা ভাষার প্রথম কবিতা (গান) সংকলন — প্রাচীন যুগের বৌদ্ধ সহজিয়া সাধকদের পদ এক পুঁথিতে সংকলিত; ১৯০৭ সালে নেপাল থেকে পাওয়া।' },
                  { type: 'wrong', text: 'বৈষ্ণব পদাবলি — মধ্যযুগের রচনা, চর্যাপদের কয়েকশো বছর পরের।' },
                  { type: 'wrong', text: 'ঐতরেয় আরণ্যক — সংস্কৃত বৈদিক গ্রন্থ; এতে প্রথম ‘বঙ্গ’ নামের উল্লেখ পাওয়া যায়, বাংলা কবিতা নয়।' },
                  { type: 'wrong', text: 'দোহাকোষ — অপভ্রংশ ভাষায় লেখা দোহার সংকলন; হরপ্রসাদ শাস্ত্রী চর্যাপদের সাথে একই বইয়ে ছাপেন, তবে বাংলা নয়।' }
                ],
                footerNote: 'উত্তরে ভুল মনে হচ্ছে? জানান'
              },
              {
                id: 'bn-3',
                examNote: '১২টি পরীক্ষায়',
                question: 'কাজী নজরুল ইসলামের প্রথম প্রকাশিত কাব্যগ্রন্থ কোনটি?',
                options: ['বিষের বাঁশী', 'অগ্নিবীণা', 'সঞ্চিতা', 'দোলনচাঁপা'],
                answerIndex: 1,
                explanation: '১৯২২ সালের অক্টোবর মাসে কাজী নজরুল ইসলামের প্রথম কাব্যগ্রন্থ "অগ্নিবীণা" প্রকাশিত হয়। এতে মোট ১২টি কবিতা রয়েছে।',
                explanationPoints: [
                  { type: 'correct', text: 'অগ্নিবীণা (১৯২২) কাজী নজরুল ইসলামের প্রথম কাব্যগ্রন্থ; এতে ‘বিদ্রোহী’, ‘কামাল পাশা’ প্রভৃতি কবিতা রয়েছে।' },
                  { type: 'wrong', text: 'বিষের বাঁশী ১৯২৪ সালে প্রকাশিত নজরুলের একটি কাব্যগ্রন্থ।' }
                ],
                footerNote: ''
              }
            ],
            'সন্ধি ও ব্যাকরণ': [
              {
                id: 'bn-4',
                examNote: '৮টি পরীক্ষায়',
                question: "'বিদ্যালয়' শব্দের সঠিক সন্ধি বিচ্ছেদ কোনটি?",
                options: ['বিদ্যা + আলয়', 'বিদ + আলয়', 'বিদ্যা + লয়', 'বিদ্য + আলয়'],
                answerIndex: 0,
                explanation: 'অ-কার কিংবা আ-কারের পর অ-কার কিংবা আ-কার থাকলে উভয়ে মিলে আ-কার হয় এবং তা পূর্ববর্তী ব্যঞ্জনের সাথে যুক্ত হয় (বিদ্যা + আলয় = বিদ্যালয়)।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'bn-5',
                examNote: '৫টি পরীক্ষায়',
                question: "কোনটি শুদ্ধ বানান?",
                options: ['সমিচীন', 'সমীচীন', 'সমীচিন', 'সমিচিন'],
                answerIndex: 1,
                explanation: "'সমীচীন' শব্দটিতে দুটিই দীর্ঘ ঈ-কার (ী) ব্যবহৃত হয়। এর অর্থ সংগত বা ন্যায্য।",
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'bn-6',
                examNote: '৪টি পরীক্ষায়',
                question: "'সংশয়'-এর বিপরীতার্থক শব্দ কোনটি?",
                options: ['নির্ভয়', 'প্রত্যয়', 'বিস্ময়', 'দ্বিধা'],
                answerIndex: 1,
                explanation: "'সংশয়' অর্থ সন্দেহ বা দ্বিধা, আর এর বিপরীত শব্দ 'প্রত্যয়' অর্থ বিশ্বাস বা আস্থা।",
                explanationPoints: [],
                footerNote: ''
              }
            ]
          }
        },
        'ইংরেজি': {
          topics: {
            'Parts of Speech & Grammar': [
              {
                id: 'en-1',
                examNote: '৭টি পরীক্ষায়',
                question: "Identify the correct passive form of: 'Do not shut the door.'",
                options: [
                  'Let not the door be shut.',
                  'The door should not shut.',
                  'Let the door not be shut.',
                  'Both A and C are correct.'
                ],
                answerIndex: 3,
                explanation: "Negative imperative বাক্যকে Passive করার সময় 'Let not + object + be + V3' অথবা 'Let + object + not + be + V3' উভয় গঠনই সঠিক।",
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'en-2',
                examNote: '১১টি পরীক্ষায়',
                question: "He has been ill _____ Friday last.",
                options: ['from', 'since', 'for', 'on'],
                answerIndex: 1,
                explanation: 'নির্দিষ্ট সময় বা Point of time (যেমন: Friday last, morning, 2010) বোঝাতে since বসে।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'en-3',
                examNote: '৩টি পরীক্ষায়',
                question: "Which word is an example of an Abstract Noun?",
                options: ['Honesty', 'Team', 'Gold', 'Dhaka'],
                answerIndex: 0,
                explanation: 'Honesty (সততা) একটি গুণ বা ভাবের নাম যা দেখা বা ছোঁয়া যায় না, তাই এটি Abstract Noun।',
                explanationPoints: [],
                footerNote: ''
              }
            ],
            'Vocabulary & Idioms': [
              {
                id: 'en-4',
                examNote: '১০টি পরীক্ষায়',
                question: "What is the meaning of the idiom 'Once in a blue moon'?",
                options: ['Very frequently', 'Very rarely', 'Every full moon', 'Suddenly'],
                answerIndex: 1,
                explanation: "'Once in a blue moon' একটি বহুল প্রচলিত ইংরেজি বাগধারা, যার অর্থ 'কদাচিৎ' বা 'খুবই বিরলভাবে' (Very rarely)।",
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'en-5',
                examNote: '৫টি পরীক্ষায়',
                question: "Choose the correct synonym of 'Benevolent':",
                options: ['Cruel', 'Kind', 'Selfish', 'Arrogant'],
                answerIndex: 1,
                explanation: "'Benevolent' অর্থ পরোপকারী বা দয়ালু, যার সমার্থক শব্দ হলো 'Kind' বা 'Generous'।",
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'en-6',
                examNote: '৬টি পরীক্ষায়',
                question: "Select the correctly spelled word:",
                options: ['Accomodation', 'Acommodation', 'Accommodation', 'Acomodation'],
                answerIndex: 2,
                explanation: "সঠিক বানানটি হলো 'Accommodation' (এখানে দুটি 'c' এবং দুটি 'm' থাকে)।",
                explanationPoints: [],
                footerNote: ''
              }
            ]
          }
        },
        'গণিত': {
          topics: {
            'পাটিগণিত (শতকরা ও লাভ-ক্ষতি)': [
              {
                id: 'math-1',
                examNote: '৮টি পরীক্ষায়',
                question: "একটি পণ্য ৫০০ টাকায় ক্রয় করে ৫৫০ টাকায় বিক্রয় করলে শতকরা কত লাভ হবে?",
                options: ['৫%', '১০%', '১৫%', '২০%'],
                answerIndex: 1,
                explanation: 'লাভ = ৫৫০ - ৫০০ = ৫০ টাকা। শতকরা লাভ = (৫০ ÷ ৫০০) × ১০০% = ১০%।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'math-2',
                examNote: '৪টি পরীক্ষায়',
                question: "কোনো সংখ্যার ৪০% এর সাথে ৪২ যোগ করলে ফলাফল হবে ঐ সংখ্যাটি। সংখ্যাটি কত?",
                options: ['৬০', '৭০', '৮০', '৯০'],
                answerIndex: 1,
                explanation: 'ধরি সংখ্যাটি ক। প্রশ্নমতে, ক এর ৪০% + ৪২ = ক => ০.৬ক = ৪২ => ক = ৭০।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'math-3',
                examNote: '৭টি পরীক্ষায়',
                question: "১ থেকে ১০০ পর্যন্ত সংখ্যাগুলোর যোগফল কত?",
                options: ['৫০০০', '৫০৫০', '৫১৫০', '৪৯৫০'],
                answerIndex: 1,
                explanation: 'স্বাভাবিক সংখ্যার সমষ্টির সূত্র: n(n+1)/2 = ১০০ × ১০১ ÷ ২ = ৫০৫০।',
                explanationPoints: [],
                footerNote: ''
              }
            ],
            'বীজগণিত ও জ্যামিতি': [
              {
                id: 'math-4',
                examNote: '৫টি পরীক্ষায়',
                question: "যদি a + b = 5 এবং a - b = 3 হয়, তবে ab এর মান কত?",
                options: ['4', '6', '8', '16'],
                answerIndex: 0,
                explanation: 'আমরা জানি, ab = ((a+b)/2)² - ((a-b)/2)² = (5/2)² - (3/2)² = 25/4 - 9/4 = 4।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'math-5',
                examNote: '৬টি পরীক্ষায়',
                question: "একটি সমকোণী ত্রিভুজের ভূমি ৩ সেমি এবং লম্ব ৪ সেমি হলে অতিভুজ কত সেমি?",
                options: ['৫ সেমি', '৬ সেমি', '৭ সেমি', '৮ সেমি'],
                answerIndex: 0,
                explanation: 'পিথাগোরাসের উপপাদ্য অনুসারে, অতিভুজ = √(৩² + ৪²) = √২৫ = ৫ সেমি।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'math-6',
                examNote: '৪টি পরীক্ষায়',
                question: "ত্রিভুজের তিন কোণের সমষ্টি কত ডিগ্রি?",
                options: ['৯০°', '১৮০°', '২৭০°', '৩৬০°'],
                answerIndex: 1,
                explanation: 'যেকোনো ত্রিভুজের অভ্যন্তরীণ তিনটি কোণের সমষ্টি সর্বদা ১৮০°।',
                explanationPoints: [],
                footerNote: ''
              }
            ]
          }
        },
        'সাধারণ জ্ঞান': {
          topics: {
            'বাংলাদেশ বিষয়াবলি': [
              {
                id: 'gk-1',
                examNote: '৯টি পরীক্ষায়',
                question: "বাংলাদেশের সংবিধান কবে কার্যকর হয়?",
                options: ['৪ নভেম্বর ১৯৭২', '১৬ ডিসেম্বর ১৯৭২', '২৬ মার্চ ১৯৭২', '১০ জানুয়ারি ১৯৭২'],
                answerIndex: 1,
                explanation: '১৯৭২ সালের ৪ নভেম্বর গণপরিষদে সংবিধান গৃহীত হয় এবং একই বছরের ১৬ ডিসেম্বর বিজয় দিবসে তা কার্যকর হয়।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'gk-2',
                examNote: '৫টি পরীক্ষায়',
                question: "পদ্মা বহুমুখী সেতুর মোট দৈর্ঘ্য কত কিলোমিটার?",
                options: ['৫.১৫ কিমি', '৬.১৫ কিমি', '৬.৫০ কিমি', '৭.১৫ কিমি'],
                answerIndex: 1,
                explanation: 'মূল পদ্মা সেতুর দৈর্ঘ্য ৬.১৫ কিলোমিটার এবং প্রস্থ ১৮.১০ মিটার।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'gk-3',
                examNote: '৭টি পরীক্ষায়',
                question: "বাংলাদেশের একমাত্র প্রবাল দ্বীপ কোনটি?",
                options: ['মহেশখালী', 'সেন্টমার্টিন', 'নিঝুম দ্বীপ', 'ছেঁড়া দ্বীপ'],
                answerIndex: 1,
                explanation: 'কক্সবাজার জেলার টেকনাফ থেকে প্রায় ৯ কিমি দক্ষিণে অবস্থিত সেন্টমার্টিন বাংলাদেশের একমাত্র প্রবাল দ্বীপ।',
                explanationPoints: [],
                footerNote: ''
              }
            ],
            'আন্তর্জাতিক বিষয়াবলি': [
              {
                id: 'gk-4',
                examNote: '৮টি পরীক্ষায়',
                question: "জাতিসংঘের সদর দপ্তর কোথায় অবস্থিত?",
                options: ['জেনেভা', 'নিউইয়র্ক', 'প্যারিস', 'লন্ডন'],
                answerIndex: 1,
                explanation: 'জাতিসংঘের প্রধান সদর দপ্তর যুক্তরাষ্ট্রের নিউইয়র্ক শহরে অবস্থিত।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'gk-5',
                examNote: '৪টি পরীক্ষায়',
                question: "বিশ্বের দীর্ঘতম নদী কোনটি?",
                options: ['আমাজন', 'নীলনদ', 'মিসিসিপি', 'ইয়াংসিকিয়াং'],
                answerIndex: 1,
                explanation: 'আফ্রিকা মহাদেশের নীলনদ (দৈর্ঘ্য প্রায় ৬,৬৫০ কিমি) বিশ্বের দীর্ঘতম নদী।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'gk-6',
                examNote: '৬টি পরীক্ষায়',
                question: "সূর্যোদয়ের দেশ বলা হয় কোন দেশকে?",
                options: ['নরওয়ে', 'জাপান', 'দক্ষিণ কোরিয়া', 'ফিনল্যান্ড'],
                answerIndex: 1,
                explanation: 'ভৌগোলিকভাবে পূর্ব প্রান্তে অবস্থিত হওয়ায় জাপানকে "সূর্যোদয়ের দেশ" বলা হয়।',
                explanationPoints: [],
                footerNote: ''
              }
            ]
          }
        },
        'বিজ্ঞান': {
          topics: {
            'মানবদেহ ও পুষ্টি': [
              {
                id: 'sci-1',
                examNote: '৭টি পরীক্ষায়',
                question: "সূর্যের আলো থেকে মানবদেহে কোন ভিটামিন তৈরি হয়?",
                options: ['ভিটামিন এ', 'ভিটামিন সি', 'ভিটামিন ডি', 'ভিটামিন কে'],
                answerIndex: 2,
                explanation: 'সূর্যের অতিবেগুনি রশ্মির সাহায্যে মানবদেহের ত্বকে কোলেস্টেরল থেকে ভিটামিন ডি সংশ্লেষিত হয়।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'sci-2',
                examNote: '৫টি পরীক্ষায়',
                question: "মানবদেহের সবচেয়ে বড় গ্রন্থি কোনটি?",
                options: ['অগ্ন্যাশয়', 'যকৃত (Liver)', 'থাইরয়েড', 'পিটুইটারি'],
                answerIndex: 1,
                explanation: 'যকৃত বা লিভার মানবদেহের সবচেয়ে বড় এবং গুরুত্বপূর্ণ গ্রন্থি।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'sci-3',
                examNote: '৮টি পরীক্ষায়',
                question: "কোন রক্তের গ্রুপকে 'সর্বজনীন দাতা' (Universal Donor) বলা হয়?",
                options: ['A+', 'B+', 'AB+', 'O- (O নেগেটিভ)'],
                answerIndex: 3,
                explanation: 'O নেগেটিভ (O-) রক্তের লোহিত রক্তকণিকায় কোনো অ্যান্টিজেন থাকে না, তাই জরুরি প্রয়োজনে যেকোনো গ্রুপকে এই রক্ত দেওয়া যায়।',
                explanationPoints: [],
                footerNote: ''
              }
            ],
            'ভৌত বিজ্ঞান ও প্রযুক্তি': [
              {
                id: 'sci-4',
                examNote: '৬টি পরীক্ষায়',
                question: "শব্দের গতি সবচেয়ে বেশি কোন মাধ্যমে?",
                options: ['শূন্য মাধ্যমে', 'বায়বীয় মাধ্যমে', 'তরল মাধ্যমে', 'কঠিন মাধ্যমে'],
                answerIndex: 3,
                explanation: 'কঠিন পদার্থের অণুগুলো খুব কাছাকাছি থাকে বলে কঠিন মাধ্যমে শব্দের বেগ সবচেয়ে বেশি হয়।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'sci-5',
                examNote: '৪টি পরীক্ষায়',
                question: "পানির স্ফুটনাঙ্ক (Boiling Point) কত ডিগ্রি সেলসিয়াস?",
                options: ['০° সেলসিয়াস', '৫০° সেলসিয়াস', '১০০° সেলসিয়াস', '২১২° ফারেনহাইট'],
                answerIndex: 2,
                explanation: 'স্বাভাবিক বায়ুমণ্ডলীয় চাপে বিশুদ্ধ পানির স্ফুটনাঙ্ক ১০০° সেলসিয়াস।',
                explanationPoints: [],
                footerNote: ''
              },
              {
                id: 'sci-6',
                examNote: '৫টি পরীক্ষায়',
                question: "বৈদ্যুতিক বাল্বের ফিলামেন্ট কী ধাতু দিয়ে তৈরি?",
                options: ['তামা', 'টাংস্টেন', 'অ্যালুমিনিয়াম', 'নাইক্রোম'],
                answerIndex: 1,
                explanation: 'টাংস্টেন ধাতুর গলনাঙ্ক অত্যন্ত বেশি (প্রায় ৩,৪২২° সেলসিয়াস), তাই উচ্চ তাপেও এটি গলে না।',
                explanationPoints: [],
                footerNote: ''
              }
            ]
          }
        }
      }
    };

    // =========================================================================
    // 3. STATE MANAGEMENT & LOCAL STORAGE PERSISTENCE
    // =========================================================================
    const STORAGE_KEY = 'smart_bn_mcq_portal_v2';

    let appState = window.appState = {
      questionBank: null,
      activeTab: 'subjects',
      selectedSubject: null,
      selectedTopic: null,
      practiceMode: 'quiz', // 'quiz' | 'read'
      practiceAnswers: {},
      exam: {
        active: false,
        questions: [],
        userAnswers: {},
        timeLimitSeconds: 0,
        remainingSeconds: 0,
        timerInterval: null,
        negativeMarking: false,
        startTime: null
      }
    };

    // Large question banks are stored in IndexedDB (much larger quota than localStorage).
    const MJS_DB_NAME = 'my_job_solution_db';
    const MJS_DB_STORE = 'app_data';
    function openMjsDatabase() {
      return new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) return reject(new Error('IndexedDB unavailable'));
        const request = indexedDB.open(MJS_DB_NAME, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(MJS_DB_STORE)) db.createObjectStore(MJS_DB_STORE);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('Database open failed'));
      });
    }
    async function readQuestionBankFromDb() {
      const db = await openMjsDatabase();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(MJS_DB_STORE, 'readonly');
        const req = tx.objectStore(MJS_DB_STORE).get(STORAGE_KEY);
        req.onsuccess = () => { db.close(); resolve(req.result || null); };
        req.onerror = () => { db.close(); reject(req.error); };
      });
    }
    async function writeQuestionBankToDb(value) {
      const db = await openMjsDatabase();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(MJS_DB_STORE, 'readwrite');
        tx.objectStore(MJS_DB_STORE).put(value, STORAGE_KEY);
        tx.oncomplete = () => { db.close(); resolve(true); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error || new Error('Database write failed')); };
      });
    }
    async function readMjsStoredValue(key) {
      const db=await openMjsDatabase();
      return new Promise((resolve,reject)=>{const tx=db.transaction(MJS_DB_STORE,'readonly');const req=tx.objectStore(MJS_DB_STORE).get(key);req.onsuccess=()=>{db.close();resolve(req.result??null)};req.onerror=()=>{db.close();reject(req.error)}});
    }
    async function writeMjsStoredValue(key,value) {
      const db=await openMjsDatabase();
      return new Promise((resolve,reject)=>{const tx=db.transaction(MJS_DB_STORE,'readwrite');tx.objectStore(MJS_DB_STORE).put(value,key);tx.oncomplete=()=>{db.close();resolve(true)};tx.onerror=tx.onabort=()=>{db.close();reject(tx.error||new Error('Database write failed'))}});
    }
    async function removeQuestionBankFromDb() {
      try {
        const db = await openMjsDatabase();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(MJS_DB_STORE, 'readwrite');
          tx.objectStore(MJS_DB_STORE).delete(STORAGE_KEY);
          tx.oncomplete = resolve; tx.onerror = tx.onabort = () => reject(tx.error);
        });
        db.close();
      } catch (e) { console.warn('Could not clear saved question bank.', e); }
    }

    async function loadInitialData() {
      try {
        appState.practiceAnswers = JSON.parse(localStorage.getItem('mjs_practice_answers_v1') || 'null')
          || window.MJS_BACKUP_DATA?.practiceAnswers || {};
      } catch(e) { appState.practiceAnswers = window.MJS_BACKUP_DATA?.practiceAnswers || {}; }

      // A previously saved IndexedDB bank must take priority over the embedded backup
      // in exported HTML; otherwise every reload restores the old embedded snapshot.
      try {
        const dbSaved = await readQuestionBankFromDb();
        if (dbSaved && dbSaved.subjects) { appState.questionBank = dbSaved; return; }
      } catch (e) { console.warn('IndexedDB read failed; checking legacy storage.', e); }

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.subjects) {
            appState.questionBank = parsed;
            try { await writeQuestionBankToDb(parsed); localStorage.removeItem(STORAGE_KEY); }
            catch (migrationError) { console.warn('Question bank migration could not finish.', migrationError); }
            return;
          }
        }
      } catch (e) { console.warn('Legacy storage read failed; checking embedded backup.', e); }

      if (window.MJS_BACKUP_DATA && window.MJS_BACKUP_DATA.questionBank?.subjects) {
        appState.questionBank = JSON.parse(JSON.stringify(window.MJS_BACKUP_DATA.questionBank));
        try { await writeQuestionBankToDb(appState.questionBank); }
        catch (e) { console.warn('Embedded backup could not be copied to IndexedDB.', e); }
        return;
      }
      appState.questionBank = JSON.parse(JSON.stringify(DEMO_QUESTION_BANK));
      try { await writeQuestionBankToDb(appState.questionBank); }
      catch (e) { console.warn('Initial database save failed.', e); }
    }

    // Serialize writes so a later save cannot be overwritten by an earlier pending save.
    let questionBankSaveQueue = Promise.resolve();
    function saveQuestionBank() {
      // The upload handlers use this local function. Forward their saves to the
      // Supabase implementation installed by the cloud-sync script when ready.
      if (typeof window.mjsCloudSaveQuestionBank === 'function') {
        return window.mjsCloudSaveQuestionBank();
      }
      const snapshot = JSON.parse(JSON.stringify(appState.questionBank));
      if (window.MJS_BACKUP_DATA) window.MJS_BACKUP_DATA.questionBank = snapshot;
      questionBankSaveQueue = questionBankSaveQueue.catch(() => {}).then(async () => {
        await writeQuestionBankToDb(snapshot);
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        return true;
      }).catch(e => {
        console.error('IndexedDB save failed:', e);
        showToast('ডেটা স্থায়ীভাবে সংরক্ষণ করা যায়নি। ব্রাউজারের স্টোরেজ অনুমতি/খালি জায়গা পরীক্ষা করুন।', 'warning');
        return false;
      });
      return questionBankSaveQueue;
    }

    function confirmRestoreDemoData() {
      showConfirm(
        'ডিফল্ট নমুনা ডেটা ফিরিয়ে আনুন',
        'আপনার আপলোড করা বা যুক্ত করা প্রশ্নব্যাংক মুছে গিয়ে ডিফল্ট ৫টি বিষয়ের নমুনা প্রশ্নব্যাংক লোড হবে। আপনি কি নিশ্চিত?',
        () => {
          localStorage.removeItem(STORAGE_KEY);
          removeQuestionBankFromDb();
          appState.questionBank = JSON.parse(JSON.stringify(DEMO_QUESTION_BANK));
          saveQuestionBank();
          appState.selectedSubject = null;
          appState.selectedTopic = null;
          appState.practiceAnswers = {};
          updateStatusBar();
          renderSubjectsView();
          populateExamSubjects();
          showToast('ডিফল্ট নমুনা প্রশ্নব্যাংক লোড করা হয়েছে।', 'success');
          switchTab('subjects');
        }
      );
    }

    // =========================================================================
    // 4. ADD & REMOVE SUBJECTS AND TOPICS
    // =========================================================================
    function handleAddSubject(event) {
      event.preventDefault();
      const input = document.getElementById('newSubjectNameInput');
      const subjectName = (input.value || '').trim();

      if (!subjectName) {
        showToast('অনুগ্রহ করে একটি বিষয়ের নাম লিখুন।', 'warning');
        input.focus();
        return;
      }

      const existingKeys = Object.keys(appState.questionBank.subjects);
      const duplicate = existingKeys.find((k) => k.toLowerCase() === subjectName.toLowerCase());
      if (duplicate) {
        showToast(`"${duplicate}" বিষয়টির তালিকা ইতিমধ্যেই রয়েছে।`, 'warning');
        return;
      }

      appState.questionBank.subjects[subjectName] = { topics: {} };
      if (appState.questionBank.isDemo) {
        appState.questionBank.isDemo = false;
        appState.questionBank.sourceName = 'কাস্টম প্রশ্নব্যাংক';
      }

      input.value = '';
      saveQuestionBank();
      updateStatusBar();
      renderSubjectsGrid();
      populateExamSubjects();
      showToast(`"${subjectName}" নতুন বিষয় যুক্ত করা হয়েছে! টপিক আপলোড করতে বিষয়ে ক্লিক করুন।`, 'success');
    }

    function confirmDeleteSubject(event, subjectName) {
      event.stopPropagation();

      const topicsObj = appState.questionBank.subjects[subjectName]?.topics || {};
      const topicCount = Object.keys(topicsObj).length;
      let questionCount = 0;
      Object.values(topicsObj).forEach((qs) => (questionCount += qs.length));

      const detailText =
        topicCount > 0
          ? `এর ভেতরে থাকা ${toBn(topicCount)}টি টপিক ও ${toBn(questionCount)}টি প্রশ্নও মুছে যাবে।`
          : 'এই বিষয়টি বর্তমানে খালি রয়েছে।';

      showConfirm(
        'বিষয় মুছে ফেলুন',
        `আপনি কি "${subjectName}" বিষয়টি মুছে ফেলতে চান? ${detailText}`,
        () => {
          delete appState.questionBank.subjects[subjectName];

          const prefix = `${subjectName}::`;
          Object.keys(appState.practiceAnswers).forEach((key) => {
            if (key.startsWith(prefix)) {
              delete appState.practiceAnswers[key];
            }
          });

          if (appState.selectedSubject === subjectName) {
            appState.selectedSubject = null;
            appState.selectedTopic = null;
          }

          if (appState.questionBank.isDemo) {
            appState.questionBank.isDemo = false;
            appState.questionBank.sourceName = 'কাস্টম প্রশ্নব্যাংক';
          }

          saveQuestionBank();
          updateStatusBar();
          renderSubjectsView();
          populateExamSubjects();
          showToast(`"${subjectName}" বিষয়টি মুছে ফেলা হয়েছে।`, 'success');
        }
      );
    }

    function confirmDeleteTopic(event, topicName) {
      event.stopPropagation();
      const subj = appState.selectedSubject;
      if (!subj || !appState.questionBank.subjects[subj]?.topics) return;

      const qCount = (appState.questionBank.subjects[subj].topics[topicName] || []).length;

      showConfirm(
        'টপিক মুছে ফেলুন',
        `"${subj}" বিষয় থেকে "${topicName}" টপিকটি (${toBn(qCount)}টি প্রশ্ন) মুছে ফেলতে চান?`,
        () => {
          delete appState.questionBank.subjects[subj].topics[topicName];

          const prefix = `${subj}::${topicName}::`;
          Object.keys(appState.practiceAnswers).forEach((key) => {
            if (key.startsWith(prefix)) {
              delete appState.practiceAnswers[key];
            }
          });

          if (appState.selectedTopic === topicName) {
            appState.selectedTopic = null;
          }

          saveQuestionBank();
          updateStatusBar();
          renderTopicsList();
          populateExamSubjects(subj);
          showToast(`"${topicName}" টপিকটি মুছে ফেলা হয়েছে।`, 'success');
        }
      );
    }

    // =========================================================================
    // 5. STRUCTURED & STANDARD .TXT PARSER
    // Supports:
    // - Question number line alone (`১.` / `১)` / `1.`) or inline (`১. প্রশ্ন?`)
    // - Exam tag line (`📌 ৯টি পরীক্ষায়`) -> stored in `examNote`
    // - Option lines starting with ক, খ, গ, ঘ, ঙ, চ or A-F or 1-6 (with/without ) . : or space)
    // - Trailing ✅ on option line for auto answer detection + `উত্তর: ...` support
    // - `কেন:` or `ব্যাখ্যা:` block with `✔` and `✘` lines + trailing `❗` footer note
    // =========================================================================
    function parseTxtQuestions(rawText, subjectName, topicName, rejectedQuestions = []) {
      const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      const lines = normalized.split('\n');

      const questions = [];
      let currentQ = null;

      // Matches option lines like:
      // "ক নাটক", "ক) নাটক", "ঘ পালাগান ✅", "A. Option", "(খ) Option"
      const optionRegex = /^\s*(?:\(?([কখগঘঙচa-fA-F1-6])(?:[\)\.\:\-\]]|\s+))(.+)$/;

      // Matches standalone question number lines like: "১.", "১)", "1.", "2)"
      const standaloneQuestionNumRegex = /^\s*(?:প্রশ্ন\s*)?(?:[০-৯0-9]+[\.\)\:\-]|Q[\.\:\-\s]*[0-9]+[\.\)\:])\s*$/i;

      // Matches question number with inline question text like: "১. প্রশ্ন কী?" or "1) What is...?"
      const inlineQuestionStartRegex = /^\s*(?:প্রশ্ন\s*)?(?:[০-৯0-9]+[\.\)\:\-]\s*|Q[\.\:\-\s]*[0-9]+[\.\)\:]?\s*)(.+)$/i;

      // Matches exam metadata line like: "📌 ৯টি পরীক্ষায়"
      const examTagRegex = /^\s*📌\s*(.+)$/;

      // Matches answer line like: "উত্তর: ক" or "Answer: A"
      const answerRegex = /^\s*(?:উত্তর|সঠিক\s*উত্তর|Answer|Ans|Correct\s*Answer)\s*[:\-\—\=]\s*(.+)$/i;

      // Matches explanation header like: "কেন:" or "কেন: ✔ ..." or "ব্যাখ্যা: ..."
      const explanationHeaderRegex = /^\s*(?:কেন|ব্যাখ্যা|সমাধান|Explanation|Note|Exp)\s*[:\-\—\=]?\s*(.*)$/i;

      // Matches footer feedback line like: "❗ উত্তরে ভুল মনে হচ্ছে? জানান"
      const footerNoteRegex = /^\s*❗\s*(.+)$/;

      // Matches ✔ or ✘ explanation bullets
      const checkPointRegex = /^\s*✔\s*(.+)$/;
      const crossPointRegex = /^\s*✘\s*(.+)$/;

      const labelToIndexMap = {
        'ক': 0, 'a': 0, 'A': 0, '1': 0, '১': 0,
        'খ': 1, 'b': 1, 'B': 1, '2': 1, '২': 1,
        'গ': 2, 'c': 2, 'C': 2, '3': 2, '৩': 2,
        'ঘ': 3, 'd': 3, 'D': 3, '4': 3, '৪': 3,
        'ঙ': 4, 'e': 4, 'E': 4, '5': 4, '৫': 4,
        'চ': 5, 'f': 5, 'F': 5, '6': 5, '৬': 5
      };

      let inExplanation = false;

      function createEmptyQuestion(initialStem = '', examNote = '') {
        return {
          question: initialStem.trim(),
          examNote: examNote.trim(),
          options: [],
          rawAnswer: null,
          answerIndex: -1,
          explanationPoints: [],
          explanationTextParts: [],
          footerNote: ''
        };
      }

      function processExplanationLine(q, text) {
        const clean = text.trim();
        if (!clean) return;

        const footerMatch = clean.match(footerNoteRegex);
        if (footerMatch) {
          q.footerNote = footerMatch[1].trim();
          return;
        }

        const checkMatch = clean.match(checkPointRegex);
        if (checkMatch) {
          const pointText = checkMatch[1].trim();
          q.explanationPoints.push({ type: 'correct', text: pointText });
          q.explanationTextParts.push(pointText);
          return;
        }

        const crossMatch = clean.match(crossPointRegex);
        if (crossMatch) {
          const pointText = crossMatch[1].trim();
          q.explanationPoints.push({ type: 'wrong', text: pointText });
          return;
        }

        // If previous item was a point and this line continues it without a marker
        if (q.explanationPoints.length > 0) {
          const lastPt = q.explanationPoints[q.explanationPoints.length - 1];
          lastPt.text += ' ' + clean;
          if (lastPt.type === 'correct' && q.explanationTextParts.length > 0) {
            q.explanationTextParts[q.explanationTextParts.length - 1] = lastPt.text;
          }
        } else {
          q.explanationTextParts.push(clean);
        }
      }

      function finalizeQuestion(q) {
        if (!q) return;
        if (!q.question.trim() || q.options.length < 2) {
          // Preserve the answer marked in the source file even when the question
          // is rejected for editing. The rejected-question editor uses this index.
          let rejectedAnswerIndex = q.answerIndex;
          if (rejectedAnswerIndex < 0 && q.rawAnswer) {
            const ansClean = q.rawAnswer.trim();
            const labelMatch = ansClean.match(/^\(?([কখগঘঙচa-fA-F1-6])(?:[\)\.\:\-\]]|\s|$)/);
            if (labelMatch && labelToIndexMap[labelMatch[1]] !== undefined) {
              rejectedAnswerIndex = labelToIndexMap[labelMatch[1]];
            } else {
              const lowerAns = ansClean.toLowerCase();
              rejectedAnswerIndex = q.options.findIndex(opt => opt.toLowerCase() === lowerAns || opt.toLowerCase().includes(lowerAns));
            }
          }
          rejectedQuestions.push({
            question: q.question.trim(),
            options: q.options.slice(),
            rawAnswer: q.rawAnswer || '',
            selectedAnswerIndex: rejectedAnswerIndex,
            reason: !q.question.trim() ? 'প্রশ্নের লেখা পাওয়া যায়নি' : 'কমপক্ষে ২টি অপশন পাওয়া যায়নি',
            examNote: q.examNote || '',
            explanation: q.explanationTextParts.join(' ').trim(),
            explanationPoints: q.explanationPoints.map(point => ({...point})),
            footerNote: q.footerNote || '',
            answerIndex: q.answerIndex
          });
          return;
        }

        // 1. Resolve answerIndex from trailing ✅ or explicit `উত্তর:` line
        if (q.answerIndex === -1 && q.rawAnswer) {
          const ansClean = q.rawAnswer.trim();
          const labelMatch = ansClean.match(/^\(?([কখগঘঙচa-fA-F1-6])(?:[\)\.\:\-\]]|\s|$)/);
          if (labelMatch && labelToIndexMap[labelMatch[1]] !== undefined) {
            q.answerIndex = labelToIndexMap[labelMatch[1]];
          } else {
            const lowerAns = ansClean.toLowerCase();
            const matchedIdx = q.options.findIndex(
              (opt) => opt.toLowerCase() === lowerAns || opt.toLowerCase().includes(lowerAns)
            );
            q.answerIndex = matchedIdx >= 0 ? matchedIdx : 0;
          }
        }

        if (q.answerIndex < 0 || q.answerIndex >= q.options.length) {
          q.answerIndex = 0;
        }

        // 2. Build clean summary explanation string (used in exam review & fallback)
        let summaryExplanation = '';
        if (q.explanationTextParts.length > 0) {
          summaryExplanation = q.explanationTextParts.join(' ');
        } else if (q.explanationPoints.length > 0) {
          summaryExplanation = q.explanationPoints.map((p) => p.text).join(' • ');
        }

        questions.push({
          id: `${subjectName}-${topicName}-${questions.length + 1}-${Math.random().toString(36).slice(2, 7)}`,
          examNote: q.examNote.trim(),
          question: q.question.trim(),
          options: q.options.map((o) => o.trim()),
          answerIndex: q.answerIndex,
          explanation: summaryExplanation.trim(),
          explanationPoints: q.explanationPoints,
          footerNote: q.footerNote.trim()
        });
      }

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        if (!line || /^[-–—_]{3,}$/.test(line)) {
          continue;
        }

        // Check standalone question number line (e.g. "১." or "২.")
        if (standaloneQuestionNumRegex.test(line)) {
          if (currentQ) finalizeQuestion(currentQ);
          currentQ = createEmptyQuestion();
          inExplanation = false;
          continue;
        }

        // Check if line starts a new question when previous question already has options
        const qInlineMatch = line.match(inlineQuestionStartRegex);
        const isLikelyNewQuestion =
          qInlineMatch &&
          currentQ &&
          !optionRegex.test(line) &&
          !answerRegex.test(line) &&
          !explanationHeaderRegex.test(line);

        if (isLikelyNewQuestion) {
          finalizeQuestion(currentQ);
          inExplanation = false;
          currentQ = createEmptyQuestion(qInlineMatch[1]);
          continue;
        }

        // Check footer feedback line (`❗ ...`)
        const footerMatch = line.match(footerNoteRegex);
        if (footerMatch && currentQ) {
          currentQ.footerNote = footerMatch[1].trim();
          continue;
        }

        // Check explanation header (`কেন:` or `ব্যাখ্যা:`)
        const expMatch = line.match(explanationHeaderRegex);
        if (expMatch && currentQ && (currentQ.options.length > 0 || inExplanation)) {
          inExplanation = true;
          if (expMatch[1] && expMatch[1].trim()) {
            processExplanationLine(currentQ, expMatch[1]);
          }
          continue;
        }

        // Check explicit answer line (`উত্তর: ...`)
        const ansMatch = line.match(answerRegex);
        if (ansMatch && currentQ) {
          inExplanation = false;
          currentQ.rawAnswer = ansMatch[1].trim();
          continue;
        }

        // Check option line (`ক নাটক`, `ঘ পালাগান ✅`, etc.)
        const optMatch = line.match(optionRegex);
        if (optMatch && currentQ && currentQ.rawAnswer === null && !inExplanation) {
          let rawOptText = optMatch[2].trim();
          const optIdx = currentQ.options.length;

          // Detect trailing checkmark `✅` or `✔` at end of option
          if (/✅\s*$/.test(rawOptText)) {
            currentQ.answerIndex = optIdx;
            rawOptText = rawOptText.replace(/✅\s*$/, '').trim();
          }

          currentQ.options.push(rawOptText);
          continue;
        }

        // If we already have options & answer (or `✅` was already found) and a fresh question-like line appears
        if (
          currentQ &&
          currentQ.options.length >= 2 &&
          (currentQ.rawAnswer !== null || currentQ.answerIndex !== -1) &&
          !inExplanation &&
          !examTagRegex.test(line) &&
          !checkPointRegex.test(line) &&
          !crossPointRegex.test(line)
        ) {
          // Could be next question stem without number or with number
          finalizeQuestion(currentQ);
          const stemText = qInlineMatch ? qInlineMatch[1] : line;
          currentQ = createEmptyQuestion(stemText);
          continue;
        }

        // Inside explanation block (`✔`, `✘`, or continuation lines)
        if (inExplanation && currentQ) {
          processExplanationLine(currentQ, line);
          continue;
        }

        // Check exam tag line (`📌 ৯টি পরীক্ষায়`)
        const examMatch = line.match(examTagRegex);
        if (examMatch) {
          if (!currentQ) {
            currentQ = createEmptyQuestion('', examMatch[1]);
          } else if (!currentQ.question) {
            currentQ.examNote = examMatch[1].trim();
          } else if (currentQ.options.length >= 2) {
            finalizeQuestion(currentQ);
            currentQ = createEmptyQuestion('', examMatch[1]);
          } else {
            currentQ.examNote = examMatch[1].trim();
          }
          continue;
        }

        // Otherwise, start a question or append to the current question stem
        if (!currentQ) {
          const stemText = qInlineMatch ? qInlineMatch[1] : line;
          currentQ = createEmptyQuestion(stemText);
        } else if (currentQ.options.length === 0) {
          const stemText = qInlineMatch ? qInlineMatch[1] : line;
          currentQ.question = currentQ.question
            ? `${currentQ.question} ${stemText.trim()}`
            : stemText.trim();
        }
      }

      finalizeQuestion(currentQ);
      return questions;
    }

    // =========================================================================
    // 6. DIRECT TOPIC UPLOAD (INSIDE SELECTED SUBJECT) & FOLDER UPLOAD
    // =========================================================================
    function toggleQuickPasteTopicBox(forceState) {
      const box = document.getElementById('quickPasteTopicBox');
      const label = document.getElementById('toggleQuickPasteLabel');
      const shouldShow = typeof forceState === 'boolean' ? forceState : box.classList.contains('hidden');

      if (shouldShow) {
        box.classList.remove('hidden');
        label.textContent = 'টেক্সট বক্স বন্ধ করুন';
      } else {
        box.classList.add('hidden');
        label.textContent = 'টেক্সট পেস্ট করে টপিক যোগ';
      }
    }

    function addTopicQuestionsToSubject(subjectName, topicName, questions) {
      if (!appState.questionBank.subjects[subjectName]) {
        appState.questionBank.subjects[subjectName] = { topics: {} };
      }

      const existing = appState.questionBank.subjects[subjectName].topics[topicName] || [];
      // Repeated uploads are additive: an earlier topic is never silently replaced.
      appState.questionBank.subjects[subjectName].topics[topicName] = existing.concat(questions);

      if (appState.questionBank.isDemo) {
        appState.questionBank.isDemo = false;
        appState.questionBank.sourceName = 'কাস্টম প্রশ্নব্যাংক';
      }

      saveQuestionBank();
      updateStatusBar();
      renderTopicsList();
      populateExamSubjects(subjectName);
    }

    async function handleDirectTopicFilesUpload(event) {
      if(typeof window.mjsCloudIsAdmin==='function'&&!window.mjsCloudIsAdmin()){showToast('প্রশ্ন Supabase-এ যোগ করতে আগে Admin Login করুন।','warning');return;}
      const files = Array.from(event.target.files || []);
      event.target.value = '';
      if (!files.length) return;

      const subj = appState.selectedSubject;
      if (!subj) {
        showToast('প্রথমে একটি বিষয় নির্বাচন করুন।', 'warning');
        return;
      }

      const txtFiles = files.filter((f) => f.name.toLowerCase().endsWith('.txt'));
      if (!txtFiles.length) {
        showToast('অনুগ্রহ করে বৈধ .txt টপিক ফাইল নির্বাচন করুন।', 'error');
        return;
      }

      let addedTopicsCount = 0;
      let addedQuestionsCount = 0;

      for (const file of txtFiles) {
        const topicName = file.name.replace(/\.txt$/i, '').trim() || 'নতুন টপিক';
        try {
          const text = await file.text();
          const rejected=[];
          const questions = parseTxtQuestions(text, subj, topicName, rejected);
          rejected.forEach(q=>rejectedQuestions.push({...q,fileName:file.name,subject:subj,topic:topicName}));
          if(!questions.length&&!rejected.length)rejectedQuestions.push({fileName:file.name,subject:subj,topic:topicName,question:'',options:[],rawAnswer:'',answerIndex:-1,reason:'প্রশ্নের কাঠামো শনাক্ত করা যায়নি।'});
          if (questions.length > 0) {
            const originals = safeJson(MJS_UPLOAD_KEY, []);
            originals.push({name:file.name,subject:subj,topic:topicName});
            saveJson(MJS_UPLOAD_KEY, originals);
            addTopicQuestionsToSubject(subj, topicName, questions);
            addedTopicsCount++;
            addedQuestionsCount += questions.length;
          }
        } catch (err) {
          console.error('Error parsing topic file:', file.name, err);
          rejectedQuestions.push({fileName:file.name,subject:subj,topic:topicName,question:'',options:[],reason:'ফাইল পড়তে সমস্যা হয়েছে।'});
        }
      }

      const cloudSaved = addedQuestionsCount > 0 ? await saveQuestionBank() : true;
      if (addedQuestionsCount > 0 && !cloudSaved) {
        showToast('প্রশ্নগুলো Supabase-এ সংরক্ষণ হয়নি। উপরের ত্রুটি দেখে আবার চেষ্টা করুন।', 'warning');
        return;
      }
      if(rejectedQuestions.length){await persistRejectedQuestions();switchTab('upload');openProfilePanel('errors')}
      if (addedQuestionsCount === 0 && !rejectedQuestions.length) {
        showToast('নির্বাচিত .txt ফাইলগুলোতে সঠিক ফরম্যাটে কোনো প্রশ্ন পাওয়া যায়নি।', 'error');
        toggleFormatModal(true);
        return;
      }

      showToast(
        `"${subj}" বিষয়ে ${toBn(addedTopicsCount)}টি টপিক ও ${toBn(addedQuestionsCount)}টি প্রশ্ন যুক্ত হয়েছে!`,
        'success'
      );
    }

    async function handleQuickPasteTopicSubmit(event) {
      event.preventDefault();
      const subj = appState.selectedSubject;
      if (!subj) return;

      const titleInput = document.getElementById('quickTopicTitleInput');
      const contentInput = document.getElementById('quickTopicContentTextarea');

      const topicName = (titleInput.value || '').trim();
      const rawText = (contentInput.value || '').trim();

      if (!topicName) {
        showToast('অনুগ্রহ করে টপিকের নাম লিখুন।', 'warning');
        titleInput.focus();
        return;
      }

      if (!rawText) {
        showToast('অনুগ্রহ করে প্রশ্ন ও অপশন লিখুন বা পেস্ট করুন।', 'warning');
        contentInput.focus();
        return;
      }

      const rejected=[];
      const questions = parseTxtQuestions(rawText, subj, topicName, rejected);
      rejected.forEach(q=>rejectedQuestions.push({...q,subject:subj,topic:topicName,fileName:topicName+'.txt'}));
      if (questions.length === 0) {
        if(!rejected.length)rejectedQuestions.push({subject:subj,topic:topicName,fileName:topicName+'.txt',question:rawText,options:[],rawAnswer:'',reason:'প্রশ্নের কাঠামো শনাক্ত করা যায়নি।'});
        await persistRejectedQuestions();
        switchTab('upload');openProfilePanel('errors');
        showToast('যে প্রশ্নগুলো যুক্ত হয়নি, সেগুলো Profile > Error-এ রাখা হয়েছে।', 'warning');
        return;
      }

      addTopicQuestionsToSubject(subj, topicName, questions);
      const cloudSaved = await saveQuestionBank();
      if (!cloudSaved) {
        showToast('প্রশ্নগুলো Supabase-এ সংরক্ষণ হয়নি। উপরের ত্রুটি দেখে আবার চেষ্টা করুন।', 'warning');
        return;
      }
      if(rejected.length){await persistRejectedQuestions();switchTab('upload');openProfilePanel('errors')}
      titleInput.value = '';
      contentInput.value = '';
      toggleQuickPasteTopicBox(false);

      showToast(
        `"${subj}" বিষয়ে "${topicName}" টপিকে ${toBn(questions.length)}টি প্রশ্ন যুক্ত হয়েছে!`,
        'success'
      );
    }

    const MJS_REJECTED_KEY='mjs_rejected_questions_v1';
    let rejectedQuestions=[];
    let folderRejectedQuestions=rejectedQuestions;
    async function persistRejectedQuestions(render=true){try{await writeMjsStoredValue(MJS_REJECTED_KEY,rejectedQuestions);if(render)renderErrorRejectedQuestions()}catch(e){console.error('Could not save rejected questions:',e);showToast('Error তালিকার প্রশ্ন সংরক্ষণ করা যায়নি।','warning')}}
    async function loadRejectedQuestions(){try{const saved=await readMjsStoredValue(MJS_REJECTED_KEY);rejectedQuestions=Array.isArray(saved)?saved:[];folderRejectedQuestions=rejectedQuestions;profileRejectedQuestions=rejectedQuestions;contentRejectedQuestions=rejectedQuestions;renderErrorRejectedQuestions()}catch(e){console.warn('Could not restore rejected questions:',e)}}
    function rejectedOptionsFor(i){return (document.getElementById(`rejectedOpts${i}`)?.value||'').split(/\n+/).map(x=>x.trim().replace(/^(?:[কখগঘঙচa-fA-F1-6০-৯0-9][\)\.\:\-\s]+)/,'').trim()).filter(Boolean)}
    function renderRejectedAnswerChoices(i){const item=rejectedQuestions[i];const host=document.getElementById(`rejectedAnswerChoices${i}`);if(!item||!host)return;const opts=rejectedOptionsFor(i);host.innerHTML=opts.map((o,j)=>`<label class="flex items-center gap-3 rounded-xl border p-3 cursor-pointer ${item.selectedAnswerIndex===j?'border-emerald-500 bg-emerald-50':'border-slate-200 bg-white'}"><input type="radio" name="rejectedCorrect${i}" value="${j}" ${item.selectedAnswerIndex===j?'checked':''} onchange="setRejectedCorrectAnswer(${i},${j})" class="w-5 h-5 accent-emerald-600"><span class="flex-1 text-sm">${['ক','খ','গ','ঘ','ঙ','চ'][j]||toBn(j+1)}. ${escapeHtml(o)}</span>${item.selectedAnswerIndex===j?'<i class="fa-solid fa-check text-emerald-700"></i>':''}</label>`).join('')||'<p class="text-xs text-rose-600">অপশন লিখুন, তারপর সঠিক উত্তরে টিক দিন।</p>'}
    function setRejectedCorrectAnswer(i,j){if(!rejectedQuestions[i])return;rejectedQuestions[i].selectedAnswerIndex=j;renderRejectedAnswerChoices(i);persistRejectedQuestions(false)}
    function updateRejectedField(i,field,value){const item=rejectedQuestions[i];if(!item)return;if(field==='question')item.question=value;else if(field==='options'){item.options=rejectedOptionsFor(i);if(item.selectedAnswerIndex>=item.options.length)item.selectedAnswerIndex=-1;renderRejectedAnswerChoices(i)}persistRejectedQuestions(false)}
    function renderErrorRejectedQuestions(){const host=document.getElementById('profileErrorQuestions');const count=document.getElementById('profileErrorCount');if(count)count.textContent=rejectedQuestions.length?`${toBn(rejectedQuestions.length)}টি`:' ';if(!host)return;if(!rejectedQuestions.length){host.innerHTML='<p class="text-sm text-slate-500">কোনো অসম্পূর্ণ প্রশ্ন নেই।</p>';return;}host.innerHTML=rejectedQuestions.map((q,i)=>`<article class="rounded-xl border border-rose-200 bg-white p-3 space-y-2"><div class="flex justify-between gap-2"><b class="text-sm text-rose-700">যুক্ত হয়নি · ${toBn(i+1)}</b><small class="text-xs text-slate-500">${escapeHtml(q.subject==='Job Solution' ? mjsDecodeJobTopicMeta(q.topic||q.fileName||'TXT ফাইল').topic : (q.fileName||'TXT ফাইল'))} · ${escapeHtml(q.subject||'')} / ${escapeHtml(q.subject==='Job Solution' ? mjsDecodeJobTopicMeta(q.topic||'').topic : (q.topic||''))}</small></div><label class="text-xs font-bold">প্রশ্ন</label><textarea id="rejectedQ${i}" oninput="updateRejectedField(${i},'question',this.value)" class="w-full border rounded-lg p-2 text-sm" rows="2">${escapeHtml(q.question||'')}</textarea><label class="text-xs font-bold">অপশন (প্রতি লাইনে একটি)</label><textarea id="rejectedOpts${i}" oninput="updateRejectedField(${i},'options',this.value)" class="w-full border rounded-lg p-2 text-sm" rows="4">${escapeHtml((q.options||[]).join('\n'))}</textarea><div class="text-sm font-bold">সঠিক উত্তর — একটি অপশনে টিক দিন</div><p class="text-xs text-slate-500">ফাইলে উল্লেখিত উত্তর: ${escapeHtml(q.rawAnswer||'উল্লেখ নেই')}</p><div id="rejectedAnswerChoices${i}" class="space-y-2"></div><div class="rounded-lg bg-slate-50 p-2 text-sm"><b>ব্যাখ্যা:</b> ${escapeHtml(q.explanation||'ব্যাখ্যা নেই')}${q.examNote?`<div class="mt-1"><b>পরীক্ষার তথ্য:</b> ${escapeHtml(q.examNote)}</div>`:''}${q.footerNote?`<div class="mt-1">${escapeHtml(q.footerNote)}</div>`:''}${q.reason?`<div class="mt-1 text-xs text-amber-700">${escapeHtml(q.reason)}</div>`:''}</div><div class="grid grid-cols-2 gap-2"><button type="button" class="rounded-lg bg-emerald-700 text-white p-2.5 text-sm font-bold" onclick="addCorrectedRejectedQuestion(${i})">OK — প্রশ্ন যুক্ত করুন</button><button type="button" class="rounded-lg bg-slate-200 text-slate-800 p-2.5 text-sm font-bold" onclick="removeRejectedQuestion(${i})">বাদ দিন</button></div></article>`).join('');rejectedQuestions.forEach((q,i)=>renderRejectedAnswerChoices(i))}
    function removeRejectedQuestion(i){if(i<0||i>=rejectedQuestions.length)return;rejectedQuestions.splice(i,1);persistRejectedQuestions();showToast('প্রশ্নটি বাদ দেওয়া হয়েছে।','success')}
    function removeAllRejectedQuestions(){if(!rejectedQuestions.length){showToast('Error তালিকায় কোনো প্রশ্ন নেই।','info');return}showConfirm('সব Error রিমুভ করুন','Error তালিকার সবগুলো অসম্পূর্ণ প্রশ্ন একসাথে মুছে যাবে। আপনি কি নিশ্চিত?',()=>{rejectedQuestions.splice(0,rejectedQuestions.length);persistRejectedQuestions();showToast('সব Error প্রশ্ন রিমুভ করা হয়েছে।','success')})}
    async function addCorrectedRejectedQuestion(i){
      const item=rejectedQuestions[i];if(!item)return;
      const question=document.getElementById(`rejectedQ${i}`)?.value.trim()||'';
      const options=rejectedOptionsFor(i);
      const answerIndex=Number.isInteger(item.selectedAnswerIndex)?item.selectedAnswerIndex:-1;
      if(!question||options.length<2){showToast('প্রশ্ন এবং কমপক্ষে ২টি অপশন থাকতে হবে।','warning');return}
      if(answerIndex<0||answerIndex>=options.length){showToast('সঠিক উত্তরের পাশে টিক চিহ্ন দিন।','warning');return}
      const subject=item.subject||'সাধারণ';
      let topic=item.topic||item.fileName?.replace(/\.txt$/i,'')||'নতুন টপিক';
      let collectionName=String(item.collectionName||'').trim();
      if(subject==='Job Solution'){
        const meta=mjsDecodeJobTopicMeta(topic);
        if(meta.group){collectionName=collectionName||meta.group;topic=meta.topic;}
        else if(String(item.fileName||'').startsWith('__JOB_GROUP__')){
          const fileMeta=mjsDecodeJobTopicMeta(item.fileName);collectionName=collectionName||fileMeta.group;topic=fileMeta.topic||topic;
        }
      }
      const bankTopic=subject==='Job Solution'&&collectionName
        ? '__JOB_GROUP__'+encodeURIComponent(collectionName)+'::'+encodeURIComponent(topic)
        : topic;
      const q={id:`${subject}-${topic}-recovered-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,examNote:item.examNote||'',question,options,answerIndex,explanation:item.explanation||'',explanationPoints:item.explanationPoints||[],footerNote:item.footerNote||''};
      if(subject==='Job Solution'){q.collectionName=collectionName||'BCS Question';q.topicName=topic;}
      if(!appState.questionBank.subjects[subject])appState.questionBank.subjects[subject]={topics:{}};
      if(!appState.questionBank.subjects[subject].topics)appState.questionBank.subjects[subject].topics={};
      const target=appState.questionBank.subjects[subject].topics;
      if(!Array.isArray(target[bankTopic]))target[bankTopic]=[];
      target[bankTopic].push(q);
      const saveResult=await saveQuestionBank();
      if(!saveResult){
        target[bankTopic].pop();
        if(!target[bankTopic].length)delete target[bankTopic];
        showToast('সংশোধিত প্রশ্ন Supabase-এ সেভ হয়নি। Error তালিকায় প্রশ্নটি রাখা হয়েছে; Admin Login ও ইন্টারনেট পরীক্ষা করে আবার চেষ্টা করুন।','warning');
        return;
      }
      rejectedQuestions.splice(i,1);
      await persistRejectedQuestions();
      renderQuestionManager();updateStatusBar();populateExamSubjects(subject);
      if(subject==='Job Solution'){renderJobItems();renderJobUploadDeleteControls();}
      if(appState.selectedSubject===subject)renderSubjectsView();
      showToast('সংশোধিত প্রশ্ন Supabase-এ সফলভাবে সংরক্ষিত হয়েছে।','success');
    }


    async function handleFolderUpload(event) {
      if(typeof window.mjsCloudIsAdmin==='function'&&!window.mjsCloudIsAdmin()){showToast('প্রশ্ন Supabase-এ যোগ করতে আগে Admin Login করুন।','warning');return;}
      const files = Array.from(event.target.files || []);
      if (!files.length) return;

      const txtFiles = files.filter((f) => f.name.toLowerCase().endsWith('.txt'));
      if (!txtFiles.length) {
        showToast('নির্বাচিত ফোল্ডারে কোনো .txt ফাইল পাওয়া যায়নি!', 'error');
        event.target.value = '';
        return;
      }

      const pathPartsList = txtFiles.map((f) => {
        const rel = f.webkitRelativePath || f.name;
        return rel.split('/').filter(Boolean);
      });

      const hasNestedSubjectFolders = pathPartsList.some((parts) => parts.length >= 3);
      const rootFolderName = pathPartsList[0][0] || 'আপলোডকৃত ফোল্ডার';

      // Always merge with the existing bank so uploading another subject/folder
      // cannot erase subjects or topics uploaded earlier.
      const newSubjects = JSON.parse(JSON.stringify(appState.questionBank.subjects || {}));

      let parsedFilesCount = 0;
      let parsedQuestionsCount = 0;


      for (let i = 0; i < txtFiles.length; i++) {
        const file = txtFiles[i];
        const parts = pathPartsList[i];

        let subjectName = 'সাধারণ';
        if (hasNestedSubjectFolders && parts.length >= 3) {
          subjectName = parts[parts.length - 2].trim();
        } else if (parts.length === 2) {
          subjectName = parts[0].trim();
        } else {
          subjectName = rootFolderName;
        }

        const topicName = file.name.replace(/\.txt$/i, '').trim();

        try {
          const text = await file.text();
          const originalFiles = safeJson(MJS_UPLOAD_KEY,[]); originalFiles.push({name:file.name,subject:subjectName,topic:topicName}); saveJson(MJS_UPLOAD_KEY,originalFiles);
          const rejected = [];
          const questions = parseTxtQuestions(text, subjectName, topicName, rejected);
          rejected.forEach(q => folderRejectedQuestions.push({...q, fileName:file.name, subject:subjectName, topic:topicName}));
          if (!questions.length && !rejected.length) folderRejectedQuestions.push({fileName:file.name,subject:subjectName,topic:topicName,question:'',options:[],rawAnswer:'',answerIndex:-1,explanation:'',explanationPoints:[],reason:'প্রশ্নের কাঠামো শনাক্ত করা যায়নি। ফাইলের লেখা দেখে প্রশ্নটি হাতে লিখুন।'});

          if (questions.length > 0) {
            if (!newSubjects[subjectName]) {
              newSubjects[subjectName] = { topics: {} };
            }
            const existingQuestions = newSubjects[subjectName].topics[topicName] || [];
            newSubjects[subjectName].topics[topicName] = existingQuestions.concat(questions);
            parsedFilesCount++;
            parsedQuestionsCount += questions.length;
          }
        } catch (err) {
          console.error('Error reading file:', file.name, err);
          folderRejectedQuestions.push({fileName:file.name,subject:subjectName,topic:topicName,question:'',options:[],rawAnswer:'',answerIndex:-1,explanation:'',explanationPoints:[],reason:'ফাইল পড়তে সমস্যা হয়েছে।'});
        }
      }

      event.target.value = '';

      if (parsedQuestionsCount === 0 && folderRejectedQuestions.length === 0) {
        showToast('ফাইলগুলোতে কোনো প্রশ্ন পাওয়া যায়নি।', 'error');
        toggleFormatModal(true);
        return;
      }

      appState.questionBank = {
        isDemo: false,
        sourceName: 'আপলোড করা একাধিক বিষয়',
        subjects: newSubjects
      };

      appState.selectedSubject = null;
      appState.selectedTopic = null;

      const cloudSaved=await saveQuestionBank();
      if(!cloudSaved){showToast('প্রশ্নগুলো Supabase-এ সংরক্ষণ হয়নি। ত্রুটি দেখে আবার চেষ্টা করুন।','warning');return;}
      if(folderRejectedQuestions.length)await persistRejectedQuestions();
      updateStatusBar();
      populateExamSubjects();
      switchTab('subjects');
      if(folderRejectedQuestions.length){switchTab('upload');openProfilePanel('errors')}

      const subjectCount = Object.keys(newSubjects).length;
      showToast(
        `সফলভাবে ${toBn(subjectCount)}টি বিষয়, ${toBn(parsedFilesCount)}টি টপিক ও ${toBn(parsedQuestionsCount)}টি প্রশ্ন লোড হয়েছে!`,
        'success'
      );
    }

    function renderFolderRejectedQuestions(){renderErrorRejectedQuestions()}
    function addCorrectedFolderQuestion(i){addCorrectedRejectedQuestion(i)}
    function removeFolderRejectedQuestion(i){removeRejectedQuestion(i)}


    // =========================================================================
    // 7. SHARED RENDER HELPERS (EXAM TAG BADGE & EXPLANATION BLOCK)
    // =========================================================================
    function renderExamNoteBadge(examNote) {
      if (!examNote || !examNote.trim()) return '';
      return `
        <span class="inline-flex items-start gap-1 max-w-full text-[9px] leading-tight font-semibold px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 min-w-0">
          <span class="text-[9px] leading-none">📌</span>
          <span class="min-w-0 break-words [overflow-wrap:anywhere] whitespace-normal">${escapeHtml(examNote)}</span>
        </span>
      `;
    }

    function renderDetailedExplanationBox(q) {
      const points = Array.isArray(q.explanationPoints) ? q.explanationPoints : [];
      const hasPoints = points.length > 0;
      const hasText = Boolean(q.explanation && q.explanation.trim());
      const hasFooter = Boolean(q.footerNote && q.footerNote.trim());

      if (!hasPoints && !hasText && !hasFooter) {
        return `
          <div class="mt-4 p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 text-sm text-slate-800">
            <div class="flex items-center gap-2 font-bold text-indigo-800 mb-1">
              <i class="fa-solid fa-lightbulb text-amber-500"></i>
              <span>সঠিক উত্তর: ${bnOptionLabels[q.answerIndex]}) ${escapeHtml(q.options[q.answerIndex])}</span>
            </div>
            <p class="text-slate-700 leading-relaxed text-xs sm:text-sm">
              এই প্রশ্নের জন্য অতিরিক্ত ব্যাখ্যা যুক্ত করা হয়নি।
            </p>
          </div>
        `;
      }

      let bodyHtml = '';
      if (hasPoints) {
        const itemsHtml = points
          .map((pt) => {
            if (pt.type === 'correct') {
              return `
                <div class="flex items-start gap-2.5 p-2.5 rounded-lg bg-emerald-50/90 border border-emerald-200/80 text-emerald-950 text-xs sm:text-sm leading-relaxed">
                  <span class="font-bold text-emerald-600 shrink-0 mt-0.5">✔</span>
                  <span>${escapeHtml(pt.text)}</span>
                </div>
              `;
            }
            return `
              <div class="flex items-start gap-2.5 p-2 rounded-lg bg-white/80 border border-slate-200/70 text-slate-700 text-xs sm:text-sm leading-relaxed">
                <span class="font-bold text-rose-500 shrink-0 mt-0.5">✘</span>
                <span>${escapeHtml(pt.text)}</span>
              </div>
            `;
          })
          .join('');

        bodyHtml = `<div class="space-y-2 mt-2">${itemsHtml}</div>`;
      } else {
        bodyHtml = `
          <p class="text-slate-700 leading-relaxed text-xs sm:text-sm mt-1">
            <strong class="text-slate-900">ব্যাখ্যা:</strong> ${escapeHtml(q.explanation)}
          </p>
        `;
      }

      const footerHtml = hasFooter
        ? `
          <div class="mt-3 pt-2.5 border-t border-indigo-100/90 flex items-center gap-1.5 text-xs text-slate-500">
            <span>❗</span>
            <span>${escapeHtml(q.footerNote)}</span>
          </div>
        `
        : '';

      return `
        <div class="mt-4 p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 text-sm text-slate-800">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 font-bold text-indigo-900">
              <i class="fa-solid fa-lightbulb text-amber-500"></i>
              <span>সঠিক উত্তর: ${bnOptionLabels[q.answerIndex]}) ${escapeHtml(q.options[q.answerIndex])}</span>
            </div>
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-100/80 text-indigo-700">কেন / ব্যাখ্যা</span>
          </div>
          ${bodyHtml}
          ${footerHtml}
        </div>
      `;
    }

    // =========================================================================
    // 8. UI NAVIGATION & STATUS BAR UPDATES
    // =========================================================================
    function updateStatusBar() {
      const bank = appState.questionBank;
      const subjectNames = Object.keys(bank.subjects);
      let topicCount = 0;
      let questionCount = 0;

      subjectNames.forEach((subj) => {
        const topics = bank.subjects[subj].topics || {};
        const tNames = Object.keys(topics);
        topicCount += tNames.length;
        tNames.forEach((t) => {
          questionCount += (topics[t] || []).length;
        });
      });

      document.getElementById('dataSourceLabel').textContent = bank.isDemo
        ? 'নমুনা প্রশ্নব্যাংক লোড করা আছে'
        : `ফোল্ডার: ${bank.sourceName}`;

      const tag = document.getElementById('dataSourceTag');
      const iconBox = document.getElementById('dataBadgeIcon');
      if (bank.isDemo) {
        tag.textContent = 'ডেমো ডেটা';
        tag.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800';
        iconBox.className = 'w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0';
      } else {
        tag.textContent = 'আপলোডকৃত / কাস্টম ডেটা';
        tag.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800';
        iconBox.className = 'w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0';
      }

      document.getElementById('dataSummaryText').textContent =
        `${toBn(subjectNames.length)}টি বিষয় • ${toBn(topicCount)}টি টপিক • মোট ${toBn(questionCount)}টি প্রশ্ন`;
      if(typeof renderHomeTotalQuestionCount==='function')renderHomeTotalQuestionCount();
    }

    function switchTab(tabName) {
      appState.activeTab = tabName;

      ['subjects', 'exam', 'upload'].forEach((t) => {
        const btn = document.getElementById(`nav-${t}`);
        const view = document.getElementById(`view-${t}`);
        if (t === tabName) {
          btn.className = 'flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center justify-center gap-2 bg-white text-indigo-700 shadow-xs';
          view.classList.remove('hidden');
        } else {
          btn.className = 'flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-sm font-semibold transition flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900';
          view.classList.add('hidden');
        }
      });

      if (tabName === 'subjects') {
        renderSubjectsView();
      } else if (tabName === 'exam') {
        if (!appState.exam.active) {
          populateExamSubjects();
        }
      }
    }

    // =========================================================================
    // 9. SUBJECTS -> TOPICS -> INTERACTIVE PRACTICE VIEW
    // =========================================================================
    function getSubjectStyle(subjectName, index) {
      const styles = [
        { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'hover:border-indigo-300', icon: 'fa-book' },
        { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'hover:border-emerald-300', icon: 'fa-language' },
        { bg: 'bg-violet-50', text: 'text-violet-600', border: 'hover:border-violet-300', icon: 'fa-calculator' },
        { bg: 'bg-amber-50', text: 'text-amber-600', border: 'hover:border-amber-300', icon: 'fa-globe' },
        { bg: 'bg-sky-50', text: 'text-sky-600', border: 'hover:border-sky-300', icon: 'fa-flask' },
        { bg: 'bg-rose-50', text: 'text-rose-600', border: 'hover:border-rose-300', icon: 'fa-atom' },
      ];
      if (subjectName.includes('বাংলা')) return styles[0];
      if (subjectName.includes('ইংরেজি') || subjectName.toLowerCase().includes('english')) return styles[1];
      if (subjectName.includes('গণিত') || subjectName.toLowerCase().includes('math')) return styles[2];
      if (subjectName.includes('সাধারণ') || subjectName.toLowerCase().includes('gk')) return styles[3];
      if (subjectName.includes('বিজ্ঞান') || subjectName.toLowerCase().includes('science')) return styles[4];
      return styles[index % styles.length];
    }

    function mjsDisplayTopicName(topicKey, questionList=[]) {
      const first=(questionList||[]).find(q=>q&&q.topicName);
      if(first&&String(first.topicName).trim()) return String(first.topicName).trim();
      const key=String(topicKey||'');
      if(!key.startsWith('__JOB_GROUP__')) return key;
      const raw=key.slice('__JOB_GROUP__'.length);
      const split=raw.indexOf('::');
      const encodedTopic=split>=0?raw.slice(split+2):raw;
      try { return decodeURIComponent(encodedTopic); }
      catch(e) { return encodedTopic.replace(/%20/g,' '); }
    }
    function mjsDecodeJobTopicMeta(value) {
      const raw=String(value||'');
      if(!raw.startsWith('__JOB_GROUP__')) return {group:'',topic:raw.replace(/\.txt$/i,'')};
      const body=raw.slice('__JOB_GROUP__'.length),at=body.indexOf('::');
      const safeDecode=v=>{try{return decodeURIComponent(v)}catch(e){return v.replace(/%20/g,' ')}};
      return at<0?{group:'',topic:safeDecode(body)}:{group:safeDecode(body.slice(0,at)),topic:safeDecode(body.slice(at+2)).replace(/\.txt$/i,'')};
    }

    function renderBreadcrumbs() {
      const bc = document.getElementById('breadcrumbs');
      const actions = document.getElementById('viewActionButtons');
      let html = `
        <button onclick="openSubjectsRoot()" class="flex items-center gap-1.5 hover:text-indigo-600 transition ${!appState.selectedSubject ? 'font-bold text-indigo-700' : ''}">
          <i class="fa-solid fa-house text-xs"></i>
          <span>সকল বিষয়</span>
        </button>
      `;

      if (appState.selectedSubject) {
        html += `
          <i class="fa-solid fa-chevron-right text-[10px] text-slate-400"></i>
          <button onclick="openSubjectTopics('${escapeHtml(appState.selectedSubject)}')" class="hover:text-indigo-600 transition ${!appState.selectedTopic ? 'font-bold text-indigo-700' : ''}">
            ${escapeHtml(appState.selectedSubject)}
          </button>
        `;
      }

      if (appState.selectedTopic) {
        html += `
          <i class="fa-solid fa-chevron-right text-[10px] text-slate-400"></i>
          <span class="font-bold text-indigo-700">${escapeHtml(appState.selectedSubject==='Job Solution' ? mjsDisplayTopicName(appState.selectedTopic, appState.questionBank.subjects?.['Job Solution']?.topics?.[appState.selectedTopic]) : appState.selectedTopic)}</span>
        `;
      }

      bc.innerHTML = html;

      if (appState.selectedTopic) {
        actions.innerHTML = `
          <button onclick="openSubjectTopics('${escapeHtml(appState.selectedSubject)}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5">
            <i class="fa-solid fa-arrow-left"></i> টপিক তালিকায় ফিরুন
          </button>
        `;
      } else if (appState.selectedSubject) {
        actions.innerHTML = `
          <button onclick="openSubjectsRoot()" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5">
            <i class="fa-solid fa-arrow-left"></i> সব বিষয়ে ফিরুন
          </button>
        `;
      } else {
        actions.innerHTML = '';
      }
    }

    function renderSubjectsView() {
      renderBreadcrumbs();
      const subjectsDiv = document.getElementById('subjectsGridContainer');
      const topicsDiv = document.getElementById('topicsListContainer');
      const practiceDiv = document.getElementById('practiceContainer');

      subjectsDiv.classList.add('hidden');
      topicsDiv.classList.add('hidden');
      practiceDiv.classList.add('hidden');

      if (!appState.selectedSubject) {
        subjectsDiv.classList.remove('hidden');
        renderSubjectsGrid();
      } else if (!appState.selectedTopic) {
        topicsDiv.classList.remove('hidden');
        renderTopicsList();
      } else {
        practiceDiv.classList.remove('hidden');
        renderPracticeTopic();
      }
    }

    function openSubjectsRoot() {
      appState.selectedSubject = null;
      appState.selectedTopic = null;
      renderSubjectsView();
    }

    function openSubjectTopics(subjectName) {
      appState.selectedSubject = subjectName;
      appState.selectedTopic = null;
      renderSubjectsView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openTopicPractice(topicName) {
      appState.selectedTopic = topicName;
      renderSubjectsView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderSubjectsGrid() {
      const grid = document.getElementById('subjectsGrid');
      const query = (document.getElementById('subjectSearchInput')?.value || '').trim().toLowerCase();
      const subjects = appState.questionBank.subjects;
      const subjectNames = Object.keys(subjects).filter((s) => s !== 'Job Solution' && s.toLowerCase().includes(query));

      if (!subjectNames.length) {
        grid.innerHTML = `
          <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <p class="text-slate-600 text-sm font-semibold">কোনো বিষয় খুঁজে পাওয়া যায়নি।</p>
            <p class="text-slate-400 text-xs">উপরের "নতুন বিষয় যুক্ত করুন" বক্স থেকে নতুন বিষয় তৈরি করতে পারেন।</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = subjectNames
        .map((subj, idx) => {
          const style = getSubjectStyle(subj, idx);
          const topicsObj = subjects[subj].topics || {};
          const topicNames = Object.keys(topicsObj);
          let totalQ = 0;
          let answeredQ = 0;

          topicNames.forEach((t) => {
            const qs = topicsObj[t] || [];
            totalQ += qs.length;
            qs.forEach((q) => {
              if (appState.practiceAnswers[`${subj}::${t}::${q.id}`] !== undefined) {
                answeredQ++;
              }
            });
          });

          const progressPct = totalQ > 0 ? Math.round((answeredQ / totalQ) * 100) : 0;

          return `
            <div onclick="openSubjectTopics('${escapeHtml(subj)}')" class="subject-card cursor-pointer bg-white rounded-2xl border border-slate-200/90 ${style.border} p-5 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-2 mb-4">
                  <div class="w-12 h-12 rounded-2xl ${style.bg} ${style.text} flex items-center justify-center text-xl group-hover:scale-105 transition">
                    <i class="fa-solid ${style.icon}"></i>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      ${toBn(topicNames.length)}টি টপিক
                    </span>
                    <button
                      type="button"
                      title="বিষয়টি মুছে ফেলুন"
                      onclick="confirmDeleteSubject(event, '${escapeHtml(subj)}')"
                      class="w-8 h-8 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition"
                    >
                      <i class="fa-solid fa-trash-can text-xs"></i>
                    </button>
                  </div>
                </div>
                <h3 class="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition mb-1">${escapeHtml(subj)}</h3>
                <p class="text-xs text-slate-500">মোট প্রশ্ন: <strong class="text-slate-700">${toBn(totalQ)}</strong> টি</p>
              </div>

              <div class="mt-5 pt-3.5 border-t border-slate-100">
                <div class="flex items-center justify-between text-xs mb-1.5">
                  <span class="text-slate-500">অনুশীলন অগ্রগতি</span>
                  <span class="font-bold text-slate-700">${toBn(answeredQ)}/${toBn(totalQ)} (${toBn(progressPct)}%)</span>
                </div>
                <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div class="bg-indigo-600 h-full rounded-full transition-all" style="width: ${progressPct}%"></div>
                </div>
              </div>
            </div>
          `;
        })
        .join('');
    }

    function renderTopicsList() {
      const subj = appState.selectedSubject;
      const subjectData = appState.questionBank.subjects[subj];
      if (!subjectData) return openSubjectsRoot();

      const topicsObj = subjectData.topics || {};
      const topicNames = Object.keys(topicsObj);

      document.getElementById('selectedSubjectTitle').textContent = `${subj} — টপিকসমূহ`;
      document.getElementById('selectedSubjectSubtitle').textContent =
        `মোট ${toBn(topicNames.length)}টি টপিক রয়েছে। অনুশীলন করতে টপিকে ক্লিক করুন অথবা উপরে সরাসরি নতুন টপিক আপলোড করুন।`;
      document.getElementById('directUploadSubjectLabel').textContent = subj;

      const grid = document.getElementById('topicsGrid');

      if (!topicNames.length) {
        grid.innerHTML = `
          <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
            <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl mx-auto">
              <i class="fa-solid fa-folder-open"></i>
            </div>
            <h4 class="text-base font-bold text-slate-800">"${escapeHtml(subj)}" বিষয়ে এখনো কোনো টপিক যুক্ত হয়নি</h4>
            <p class="text-xs text-slate-500 max-w-md mx-auto">
              উপরের "সরাসরি টপিক আপলোড করুন" বক্স থেকে .txt ফাইল আপলোড করুন বা প্রশ্ন পেস্ট করে নতুন টপিক তৈরি করুন।
            </p>
          </div>
        `;
        return;
      }

      grid.innerHTML = topicNames
        .map((topic, idx) => {
          const questions = topicsObj[topic] || [];
          let answered = 0;
          let correct = 0;

          questions.forEach((q) => {
            const ans = appState.practiceAnswers[`${subj}::${topic}::${q.id}`];
            if (ans !== undefined) {
              answered++;
              if (ans === q.answerIndex) correct++;
            }
          });

          return `
            <div onclick="openTopicPractice('${escapeHtml(topic)}')" class="topic-card cursor-pointer bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-300 p-5 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                  <span class="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-bold group-hover:bg-indigo-600 group-hover:text-white transition">
                    ${toBn(idx + 1)}
                  </span>
                  <div class="flex items-center gap-1.5">
                    <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      ${toBn(questions.length)}টি প্রশ্ন
                    </span>
                    <button
                      type="button"
                      title="টপিকটি মুছে ফেলুন"
                      onclick="confirmDeleteTopic(event, '${escapeHtml(topic)}')"
                      class="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition"
                    >
                      <i class="fa-solid fa-trash-can text-xs"></i>
                    </button>
                  </div>
                </div>
                <h3 class="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition leading-snug mb-1">
                  ${escapeHtml(subj==='Job Solution' ? mjsDisplayTopicName(topic, questions) : topic)}
                </h3>
                ${subj==='Job Solution' ? '' : `<p class="text-[11px] text-slate-400 flex items-center gap-1"><i class="fa-regular fa-file-lines"></i> ${escapeHtml(topic)}.txt</p>`}
              </div>

              <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span class="text-slate-500">
                  উত্তর: <strong class="text-slate-700">${toBn(answered)}/${toBn(questions.length)}</strong>
                  ${answered > 0 ? ` • সঠিক: <strong class="text-emerald-600">${toBn(correct)}</strong>` : ''}
                </span>
                <span class="text-indigo-600 font-semibold group-hover:translate-x-0.5 transition">
                  শুরু করুন <i class="fa-solid fa-arrow-right ml-0.5"></i>
                </span>
              </div>
            </div>
          `;
        })
        .join('');
    }

    function setPracticeMode(mode) {
      appState.practiceMode = mode;
      const quizBtn = document.getElementById('modeQuizBtn');
      const readBtn = document.getElementById('modeReadBtn');

      if (mode === 'quiz') {
        quizBtn.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-white text-indigo-700 shadow-2xs transition flex items-center gap-1.5';
        readBtn.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5';
      } else {
        readBtn.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-white text-emerald-700 shadow-2xs transition flex items-center gap-1.5';
        quizBtn.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 transition flex items-center gap-1.5';
      }

      renderPracticeTopic();
    }

    let practiceQuestionFilter = 'all';
    function filterPracticeQuestions(mode) { practiceQuestionFilter = mode; renderPracticeTopic(); }

    function updatePracticeDashboard() {
      const subj = appState.selectedSubject;
      const topic = appState.selectedTopic;
      const questions = appState.questionBank.subjects[subj]?.topics[topic] || [];

      let answered = 0;
      let correct = 0;
      let wrong = 0;

      questions.forEach((q) => {
        const chosen = appState.practiceAnswers[`${subj}::${topic}::${q.id}`];
        if (chosen !== undefined) {
          answered++;
          if (chosen === q.answerIndex) correct++;
          else wrong++;
        }
      });

      document.getElementById('statTotal').textContent = toBn(questions.length);
      document.getElementById('statAnswered').textContent = toBn(answered);
      document.getElementById('statCorrect').textContent = toBn(correct);
      document.getElementById('statWrong').textContent = toBn(wrong);
      const skipped = questions.length - answered;
      const skippedEl = document.getElementById('statSkipped');
      if (skippedEl) skippedEl.textContent = toBn(skipped);

      const pct = questions.length > 0 ? Math.round((answered / questions.length) * 100) : 0;
      document.getElementById('practiceProgressBar').style.width = `${pct}%`;
    }

    function handlePracticeOptionClick(questionId, optionIndex) {
      if (appState.practiceMode !== 'quiz') return;

      const subj = appState.selectedSubject;
      const topic = appState.selectedTopic;
      const key = `${subj}::${topic}::${questionId}`;

      if (appState.practiceAnswers[key] !== undefined) return;

      appState.practiceAnswers[key] = optionIndex;
      updatePracticeDashboard();
      renderPracticeTopic();
    }

    function resetTopicPractice() {
      practiceQuestionFilter = 'all';
      const subj = appState.selectedSubject;
      const topic = appState.selectedTopic;
      const questions = appState.questionBank.subjects[subj]?.topics[topic] || [];

      questions.forEach((q) => {
        delete appState.practiceAnswers[`${subj}::${topic}::${q.id}`];
      });

      updatePracticeDashboard();
      renderPracticeTopic();
      showToast('এই টপিকের অনুশীলন স্কোর রিসেট করা হয়েছে।', 'info');
    }

    function renderPracticeTopic() {
      const subj = appState.selectedSubject;
      const topic = appState.selectedTopic;
      const questions = appState.questionBank.subjects[subj]?.topics[topic] || [];

      document.getElementById('practiceSubjectBadge').textContent = subj;
      document.getElementById('practiceTopicTitle').textContent = subj==='Job Solution' ? mjsDisplayTopicName(topic, questions) : topic;
      updatePracticeDashboard();

      const listEl = document.getElementById('practiceQuestionsList');
      const isReadMode = appState.practiceMode === 'read';

      const visibleQuestions = questions.map((q, qIdx) => ({q, qIdx})).filter(({q}) => {
        const choice = appState.practiceAnswers[`${subj}::${topic}::${q.id}`];
        if (practiceQuestionFilter === 'wrong') return choice !== undefined && choice !== q.answerIndex;
        if (practiceQuestionFilter === 'correct') return choice !== undefined && choice === q.answerIndex;
        if (practiceQuestionFilter === 'skipped') return choice === undefined;
        return true;
      });
      const filterTitle = practiceQuestionFilter === 'wrong' ? 'ভুল উত্তর' : practiceQuestionFilter === 'correct' ? 'সঠিক উত্তর' : practiceQuestionFilter === 'skipped' ? 'উত্তর দেননি' : '';
      listEl.innerHTML = (practiceQuestionFilter !== 'all' ? `<div class="flex items-center justify-between gap-2 bg-indigo-50 rounded-xl p-3"><b class="text-indigo-800 text-sm">${filterTitle} — ${toBn(visibleQuestions.length)}টি প্রশ্ন</b><button type="button" onclick="filterPracticeQuestions('all')" class="text-indigo-700 font-bold text-sm underline">সব প্রশ্ন দেখুন</button></div>` : '') + (visibleQuestions.length ? visibleQuestions
        .map(({q, qIdx}) => {
          const key = `${subj}::${topic}::${q.id}`;
          const userChoice = appState.practiceAnswers[key];
          const isAnswered = userChoice !== undefined;
          const showRevealed = isReadMode || isAnswered;

          const optionsHtml = q.options
            .map((optText, optIdx) => {
              const label = bnOptionLabels[optIdx] || toBn(optIdx + 1);
              let btnStyle = 'border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 text-slate-700';
              let badgeStyle = 'bg-slate-100 text-slate-700';
              let statusIcon = '';

              if (showRevealed) {
                if (optIdx === q.answerIndex) {
                  btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold ring-1 ring-emerald-500/30';
                  badgeStyle = 'bg-emerald-600 text-white';
                  statusIcon = '<i class="fa-solid fa-circle-check text-emerald-600 text-lg ml-auto shrink-0"></i>';
                } else if (isAnswered && optIdx === userChoice && userChoice !== q.answerIndex) {
                  btnStyle = 'border-rose-500 bg-rose-50 text-rose-950 font-semibold ring-1 ring-rose-500/30';
                  badgeStyle = 'bg-rose-600 text-white';
                  statusIcon = '<i class="fa-solid fa-circle-xmark text-rose-600 text-lg ml-auto shrink-0"></i>';
                } else {
                  btnStyle = 'border-slate-200/80 bg-slate-50/60 text-slate-500';
                  badgeStyle = 'bg-slate-200/70 text-slate-500';
                }
              }

              const clickableClass = !showRevealed ? 'cursor-pointer active:scale-[0.995]' : 'cursor-default';

              return `
                <button
                  type="button"
                  onclick="handlePracticeOptionClick('${escapeHtml(q.id)}', ${optIdx})"
                  ${showRevealed ? 'disabled' : ''}
                  class="w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 ${btnStyle} ${clickableClass}"
                >
                  <span class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${badgeStyle}">
                    ${label}
                  </span>
                  <span class="text-sm sm:text-base leading-snug">${escapeHtml(optText)}</span>
                  ${statusIcon}
                </button>
              `;
            })
            .join('');

          let resultBadge = '';
          if (!isReadMode && isAnswered) {
            if (userChoice === q.answerIndex) {
              resultBadge = `<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800"><i class="fa-solid fa-check mr-1"></i>সঠিক উত্তর</span>`;
            } else {
              resultBadge = `<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800"><i class="fa-solid fa-xmark mr-1"></i>ভুল উত্তর</span>`;
            }
          }

          const expState = (window.mjsExpMap || new Map()).get(String(q.id));
          const explanationOpen = expState === undefined ? showRevealed : expState === 'open';
          const explanationHtml = explanationOpen ? renderDetailedExplanationBox(q) : '';
          const actionBarHtml = window.mjsQuestionBar ? window.mjsQuestionBar(q, explanationOpen) : '';

          return `
            <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs" data-qid="${escapeHtml(String(q.id))}">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold shrink-0">
                    প্রশ্ন ${toBn(qIdx + 1)}
                  </span>
                  ${renderExamNoteBadge(q.examNote)}
                </div>
                ${resultBadge}
                ${mjsAdminQuestionActions(q)}
              </div>

              <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-relaxed mb-4">
                ${escapeHtml(q.question)}
              </h3>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                ${optionsHtml}
              </div>

              ${actionBarHtml}${explanationHtml}
            </div>
          `;
        })
        .join('') : `<div class="bg-white rounded-2xl border p-6 text-center text-slate-500">এই বিভাগে কোনো প্রশ্ন নেই।</div>`);
    }

    // =========================================================================
    // 10. CUSTOM EXAM MODE (SETUP -> TIMED TEST -> RESULT & REVIEW)
    // =========================================================================
    function populateExamSubjects(preselectSubject = null) {
      const container = document.getElementById('examSubjectCheckboxes');
      const subjects = appState.questionBank.subjects;
      const subjectNames = Object.keys(subjects);

      container.innerHTML = subjectNames
        .map((subj) => {
          const topicsObj = subjects[subj].topics || {};
          let qCount = 0;
          Object.values(topicsObj).forEach((arr) => (qCount += arr.length));

          const isChecked = preselectSubject ? subj === preselectSubject : true;

          return `
            <label class="cursor-pointer flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 bg-slate-50/50 hover:bg-indigo-50/30 transition select-none">
              <div class="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  name="examSubject"
                  value="${escapeHtml(subj)}"
                  ${isChecked ? 'checked' : ''}
                  onchange="updateExamAvailablePool()"
                  class="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <span class="text-sm font-bold text-slate-800">${escapeHtml(subj)}</span>
              </div>
              <span class="text-xs font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                ${toBn(qCount)}টি
              </span>
            </label>
          `;
        })
        .join('');

      updateExamAvailablePool();
    }

    function toggleSelectAllExamSubjects() {
      const boxes = Array.from(document.querySelectorAll('input[name="examSubject"]'));
      const allChecked = boxes.every((b) => b.checked);
      boxes.forEach((b) => (b.checked = !allChecked));
      updateExamAvailablePool();
    }

    function getSelectedExamPool() {
      const checkedSubjects = Array.from(document.querySelectorAll('input[name="examSubject"]:checked')).map(
        (el) => el.value
      );
      const pool = [];
      checkedSubjects.forEach((subj) => {
        const topicsObj = appState.questionBank.subjects[subj]?.topics || {};
        Object.keys(topicsObj).forEach((topic) => {
          (topicsObj[topic] || []).forEach((q) => {
            pool.push({
              ...q,
              subjectName: subj,
              topicName: topic
            });
          });
        });
      });
      return pool;
    }

    function updateExamAvailablePool() {
      const pool = getSelectedExamPool();
      const infoEl = document.getElementById('availablePoolInfo');
      infoEl.innerHTML = `নির্বাচিত বিষয়গুলোতে মোট প্রশ্ন রয়েছে: <span class="text-indigo-700 font-bold">${toBn(pool.length)}</span> টি`;

      const countInput = document.getElementById('examQuestionCount');
      if (pool.length > 0 && parseInt(countInput.value, 10) > pool.length) {
        countInput.value = pool.length;
      }
    }

    function setExamCountPreset(val) {
      const pool = getSelectedExamPool();
      const countInput = document.getElementById('examQuestionCount');
      if (val === 'max') {
        countInput.value = Math.max(1, pool.length);
      } else {
        countInput.value = pool.length > 0 ? Math.min(val, pool.length) : val;
      }
    }

    function startQuickSubjectExam() {
      const subj = appState.selectedSubject;
      switchTab('exam');
      populateExamSubjects(subj);
    }

    function shuffleArray(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function startCustomExam() {
      const pool = getSelectedExamPool();
      if (pool.length === 0) {
        showToast('অনুগ্রহ করে কমপক্ষে একটি বিষয় নির্বাচন করুন যাতে প্রশ্ন রয়েছে।', 'warning');
        return;
      }

      let requestedCount = parseInt(document.getElementById('examQuestionCount').value, 10);
      if (isNaN(requestedCount) || requestedCount < 1) {
        showToast('সঠিক প্রশ্নের সংখ্যা লিখুন।', 'warning');
        return;
      }

      if (requestedCount > pool.length) {
        requestedCount = pool.length;
        showToast(`সর্বোচ্চ উপলব্ধ ${toBn(pool.length)}টি প্রশ্ন নিয়ে পরীক্ষা শুরু হচ্ছে।`, 'info');
      }

      const durationVal = document.getElementById('examDurationSelect').value;
      let totalSeconds = 0;
      if (durationVal === 'auto') {
        totalSeconds = requestedCount * 60;
      } else {
        totalSeconds = parseInt(durationVal, 10) * 60;
      }

      const selectedQuestions = shuffleArray(pool).slice(0, requestedCount);

      appState.exam = {
        active: true,
        questions: selectedQuestions,
        userAnswers: {},
        timeLimitSeconds: totalSeconds,
        remainingSeconds: totalSeconds,
        timerInterval: null,
        negativeMarking: document.getElementById('negativeMarkingToggle').checked,
        startTime: Date.now()
      };

      document.getElementById('examSetupCard').classList.add('hidden');
      document.getElementById('examResultDashboard').classList.add('hidden');
      document.getElementById('examActiveRoom').classList.remove('hidden');

      document.getElementById('examTotalCounter').textContent = toBn(selectedQuestions.length);
      document.getElementById('examAnsweredCounter').textContent = '০';

      setupExamTimer();
      renderExamQuestions();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function setupExamTimer() {
      if (appState.exam.timerInterval) {
        clearInterval(appState.exam.timerInterval);
      }

      const timerBox = document.getElementById('examTimerBox');
      const timerDisplay = document.getElementById('examTimerDisplay');

      if (appState.exam.timeLimitSeconds <= 0) {
        timerBox.className = 'px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold text-sm flex items-center gap-2';
        timerDisplay.textContent = 'আনলিমিটেড';
        return;
      }

      function updateDisplay() {
        const mins = Math.floor(appState.exam.remainingSeconds / 60);
        const secs = appState.exam.remainingSeconds % 60;
        const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        timerDisplay.textContent = toBn(formatted);

        if (appState.exam.remainingSeconds <= 60) {
          timerBox.className = 'px-3.5 py-2 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 font-bold text-sm flex items-center gap-2 animate-pulse';
        } else {
          timerBox.className = 'px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-sm flex items-center gap-2';
        }
      }

      updateDisplay();
      appState.exam.timerInterval = setInterval(() => {
        appState.exam.remainingSeconds--;
        updateDisplay();

        if (appState.exam.remainingSeconds <= 0) {
          clearInterval(appState.exam.timerInterval);
          showToast('নির্ধারিত সময় শেষ হয়েছে! উত্তরপত্র স্বয়ংক্রিয়ভাবে জমা দেওয়া হলো।', 'warning');
          submitExam();
        }
      }, 1000);
    }

    function selectExamOption(qIndex, optionIndex) {
      appState.exam.userAnswers[qIndex] = optionIndex;
      const answeredCount = Object.keys(appState.exam.userAnswers).length;
      document.getElementById('examAnsweredCounter').textContent = toBn(answeredCount);
      renderExamQuestions();
    }

    function renderExamQuestions() {
      const container = document.getElementById('examQuestionsContainer');
      container.innerHTML = appState.exam.questions
        .map((q, idx) => {
          const chosen = appState.exam.userAnswers[idx];

          const optionsHtml = q.options
            .map((optText, optIdx) => {
              const label = bnOptionLabels[optIdx] || toBn(optIdx + 1);
              const isSelected = chosen === optIdx;

              const btnStyle = isSelected
                ? 'border-indigo-600 bg-indigo-50 text-indigo-950 font-semibold ring-1 ring-indigo-600/30'
                : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50 text-slate-700';

              const badgeStyle = isSelected
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700';

              return `
                <button
                  type="button"
                  onclick="selectExamOption(${idx}, ${optIdx})"
                  class="w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${btnStyle}"
                >
                  <span class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${badgeStyle}">
                    ${label}
                  </span>
                  <span class="text-sm sm:text-base leading-snug">${escapeHtml(optText)}</span>
                </button>
              `;
            })
            .join('');

          return `
            <div class="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
                    প্রশ্ন ${toBn(idx + 1)}
                  </span>
                  ${renderExamNoteBadge(q.examNote)}
                </div>
                <span class="text-[11px] font-medium text-slate-400">
                  ${escapeHtml(q.subjectName)} • ${escapeHtml(mjsShowTopic(q.topicName))}
                </span>
                ${mjsAdminQuestionActions(q)}${window.mjsReportButton(q)}
              </div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-relaxed mb-4">
                ${escapeHtml(q.question)}
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                ${optionsHtml}
              </div>
            </div>
          `;
        })
        .join('');
    }

    function confirmSubmitExam() {
      const total = appState.exam.questions.length;
      const answered = Object.keys(appState.exam.userAnswers).length;
      const unanswered = total - answered;

      const msg =
        unanswered > 0
          ? `আপনি মোট ${toBn(total)}টি প্রশ্নের মধ্যে ${toBn(answered)}টির উত্তর দিয়েছেন এবং ${toBn(unanswered)}টি বাকি আছে। আপনি কি পরীক্ষা জমা দিতে চান?`
          : `আপনি সবগুলো (${toBn(total)}টি) প্রশ্নের উত্তর দিয়েছেন। এখন কি ফলাফল দেখতে উত্তরপত্র জমা দেবেন?`;

      showConfirm('পরীক্ষা জমা দিন', msg, submitExam);
    }

    function abortExam() {
      showConfirm(
        'পরীক্ষা বাতিল করুন',
        'আপনি কি চলমান পরীক্ষাটি বাতিল করতে চান? আপনার দেওয়া উত্তরগুলো সংরক্ষিত হবে না।',
        resetExamToSetup
      );
    }

    function resetExamToSetup() {
      if (appState.exam.timerInterval) {
        clearInterval(appState.exam.timerInterval);
      }
      appState.exam.active = false;
      document.getElementById('examActiveRoom').classList.add('hidden');
      document.getElementById('examResultDashboard').classList.add('hidden');
      document.getElementById('examSetupCard').classList.remove('hidden');
      populateExamSubjects();
    }

    let examReviewFilterMode = 'all';
    function filterExamReview(mode) {
      examReviewFilterMode = mode;
      const questions = appState.exam.questions || [];
      const answers = appState.exam.userAnswers || {};
      const list = document.getElementById('examReviewList');
      const showAll = document.getElementById('examReviewShowAll');
      const label = document.getElementById('examReviewFilterLabel');
      const filtered = questions.map((q, idx) => ({q, idx, chosen: answers[idx]})).filter(({q, chosen}) => {
        if (mode === 'wrong') return chosen !== undefined && chosen !== q.answerIndex;
        if (mode === 'skipped') return chosen === undefined;
        return true;
      });
      showAll.classList.toggle('hidden', mode === 'all');
      label.classList.toggle('hidden', mode === 'all');
      label.textContent = mode === 'wrong' ? `শুধু ভুল উত্তর — ${toBn(filtered.length)}টি প্রশ্ন` : mode === 'skipped' ? `শুধু উত্তর দেননি — ${toBn(filtered.length)}টি প্রশ্ন` : '';
      if (!filtered.length) {
        list.innerHTML = `<div class="bg-white rounded-2xl border p-6 text-center text-slate-500">${mode === 'wrong' ? 'কোনো ভুল উত্তর নেই।' : mode === 'skipped' ? 'কোনো অনুত্তরিত প্রশ্ন নেই।' : 'কোনো প্রশ্ন নেই।'}</div>`;
        return;
      }
      list.innerHTML = filtered.map(({q, idx, chosen}) => {
        const isSkipped = chosen === undefined;
        const isRight = !isSkipped && chosen === q.answerIndex;
        const statusPill = isSkipped
          ? `<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">উত্তর দেননি</span>`
          : isRight ? `<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">সঠিক</span>`
          : `<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">ভুল</span>`;
        const optionsHtml = (q.options || []).map((optText, optIdx) => {
          const correct = optIdx === q.answerIndex, selected = !isSkipped && optIdx === chosen;
          const style = correct ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold' : selected ? 'border-rose-500 bg-rose-50 text-rose-950 font-semibold' : 'border-slate-200 bg-slate-50/50 text-slate-600';
          const badge = correct ? 'bg-emerald-600 text-white' : selected ? 'bg-rose-600 text-white' : 'bg-slate-200/80 text-slate-600';
          const icon = correct ? '<i class="fa-solid fa-circle-check text-emerald-600 ml-auto"></i>' : selected ? '<i class="fa-solid fa-circle-xmark text-rose-600 ml-auto"></i>' : '';
          return `<div class="p-3 rounded-xl border flex items-center gap-2.5 text-sm ${style}"><span class="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${badge}">${bnOptionLabels[optIdx] || toBn(optIdx+1)}</span><span>${escapeHtml(optText)}</span>${icon}</div>`;
        }).join('');
        return `<article class="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs"><div class="flex items-start justify-between gap-3 mb-3"><div><div class="flex flex-wrap items-center gap-2"><span class="text-[11px] font-semibold text-indigo-600">${escapeHtml(q.subjectName || '')} • ${escapeHtml(mjsShowTopic(q.topicName || ''))}</span>${renderExamNoteBadge(q.examNote)}</div><h4 class="text-base font-bold text-slate-900 mt-1">${toBn(idx+1)}. ${escapeHtml(q.question || '')}</h4></div>${statusPill}</div><div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-3">${optionsHtml}</div>${renderDetailedExplanationBox(q)}</article>`;
      }).join('');
      list.scrollIntoView({behavior:'smooth',block:'start'});
    }

    function submitExam() {
      if (appState.exam.timerInterval) {
        clearInterval(appState.exam.timerInterval);
      }
      appState.exam.active = false;

      const questions = appState.exam.questions;
      const userAnswers = appState.exam.userAnswers;
      const total = questions.length;
      let correct = 0;
      let wrong = 0;
      let skipped = 0;

      questions.forEach((q, idx) => {
        const ans = userAnswers[idx];
        if (ans === undefined) {
          skipped++;
        } else if (ans === q.answerIndex) {
          correct++;
        } else {
          wrong++;
        }
      });

      const rawScore = appState.exam.negativeMarking ? correct - wrong * 0.5 : correct;
      const finalScore = Math.max(0, Number(rawScore.toFixed(2)));
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

      document.getElementById('resFinalScore').textContent = toBn(finalScore);
      document.getElementById('resMaxScore').textContent = `/ ${toBn(total)}`;
      document.getElementById('resCorrectCount').textContent = toBn(correct);
      document.getElementById('resWrongCount').textContent = toBn(wrong);
      document.getElementById('resSkippedCount').textContent = toBn(skipped);
      document.getElementById('resAccuracy').textContent = `${toBn(accuracy)}%`;

      const negNote = document.getElementById('resNegativeNote');
      if (appState.exam.negativeMarking) {
        negNote.classList.remove('hidden');
      } else {
        negNote.classList.add('hidden');
      }

      const reviewList = document.getElementById('examReviewList');
      reviewList.innerHTML = questions
        .map((q, idx) => {
          const chosen = userAnswers[idx];
          const isSkipped = chosen === undefined;
          const isRight = !isSkipped && chosen === q.answerIndex;

          let statusPill = '';
          if (isSkipped) {
            statusPill = `<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">উত্তর দেননি</span>`;
          } else if (isRight) {
            statusPill = `<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800"><i class="fa-solid fa-check mr-1"></i>সঠিক</span>`;
          } else {
            statusPill = `<span class="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800"><i class="fa-solid fa-xmark mr-1"></i>ভুল</span>`;
          }

          const optionsHtml = q.options
            .map((optText, optIdx) => {
              const label = bnOptionLabels[optIdx] || toBn(optIdx + 1);
              let style = 'border-slate-200 bg-slate-50/50 text-slate-600';
              let badge = 'bg-slate-200/80 text-slate-600';
              let icon = '';

              if (optIdx === q.answerIndex) {
                style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                badge = 'bg-emerald-600 text-white';
                icon = '<i class="fa-solid fa-circle-check text-emerald-600 ml-auto"></i>';
              } else if (!isSkipped && optIdx === chosen && !isRight) {
                style = 'border-rose-500 bg-rose-50 text-rose-950 font-semibold';
                badge = 'bg-rose-600 text-white';
                icon = '<i class="fa-solid fa-circle-xmark text-rose-600 ml-auto"></i>';
              }

              return `
                <div class="p-3 rounded-xl border flex items-center gap-2.5 text-sm ${style}">
                  <span class="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${badge}">${label}</span>
                  <span>${escapeHtml(optText)}</span>
                  ${icon}
                </div>
              `;
            })
            .join('');

          return `
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
              <div class="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-[11px] font-semibold text-indigo-600">${escapeHtml(q.subjectName)} • ${escapeHtml(mjsShowTopic(q.topicName))}</span>
                    ${renderExamNoteBadge(q.examNote)}
                  </div>
                  <h4 class="text-base font-bold text-slate-900 mt-1">${toBn(idx + 1)}. ${escapeHtml(q.question)}</h4>
                </div>
                ${statusPill}
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-3">
                ${optionsHtml}
              </div>

              ${renderDetailedExplanationBox(q)}
            </div>
          `;
        })
        .join('');

      examReviewFilterMode = 'all';
      document.getElementById('examReviewShowAll')?.classList.add('hidden');
      document.getElementById('examReviewFilterLabel')?.classList.add('hidden');
      document.getElementById('examActiveRoom').classList.add('hidden');
      document.getElementById('examResultDashboard').classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // =========================================================================
    // 11. INITIALIZE APP ON LOAD
    // =========================================================================

    // MY JOB SOLUTION: profile, content management, editing and portable backup
    const MJS_PROFILE_KEY='mjs_profile_v1', MJS_HOME_KEY='mjs_home_cards_v1', MJS_JOB_KEY='mjs_job_items_v1', MJS_UPLOAD_KEY='mjs_uploaded_txt_v1', MJS_HOME_NOTES_KEY='mjs_home_notes_v1';
    function safeJson(key,fallback){try{const v=localStorage.getItem(key);if(v!==null)return JSON.parse(v)}catch(e){}const b=window.MJS_BACKUP_DATA;if(b){const map={'mjs_profile_v1':'profile','mjs_home_cards_v1':'home','mjs_job_items_v1':'jobs','mjs_uploaded_txt_v1':'uploadedTxt','mjs_practice_answers_v1':'practiceAnswers','mjs_home_notes_v1':'homeNotes'};if(map[key]&&b[map[key]]!==undefined)return b[map[key]]}return fallback}
    function saveJson(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(e){const b=window.MJS_BACKUP_DATA;if(b){const map={'mjs_profile_v1':'profile','mjs_home_cards_v1':'home','mjs_job_items_v1':'jobs','mjs_uploaded_txt_v1':'uploadedTxt','mjs_practice_answers_v1':'practiceAnswers','mjs_home_notes_v1':'homeNotes'};if(map[key])b[map[key]]=value;else{showToast('স্টোরেজ পূর্ণ। ডেটা সংরক্ষণ করা যায়নি।','error');return false}}else{showToast('স্টোরেজ পূর্ণ। ডেটা সংরক্ষণ করা যায়নি।','error');return false}}if(window.MJS_BACKUP_DATA){const map={'mjs_profile_v1':'profile','mjs_home_cards_v1':'home','mjs_job_items_v1':'jobs','mjs_uploaded_txt_v1':'uploadedTxt','mjs_practice_answers_v1':'practiceAnswers','mjs_home_notes_v1':'homeNotes'};if(map[key])window.MJS_BACKUP_DATA[map[key]]=value}return true}
    function renderFilteredJobQuestions(){const host=document.getElementById('filteredJobQuestions');if(!host)return;const job=appState.questionBank.subjects?.['Job Solution']?.topics||{};const other=[];Object.entries(appState.questionBank.subjects||{}).forEach(([sn,sd])=>{if(sn==='Job Solution')return;Object.entries(sd.topics||{}).forEach(([tn,qs])=>(qs||[]).forEach(q=>other.push(String(q.question||'').replace(/\s+/g,' ').trim().toLowerCase())))});const rows=[];Object.entries(job).forEach(([topic,qs])=>(qs||[]).forEach((q,i)=>{const key=String(q.question||'').replace(/\s+/g,' ').trim().toLowerCase();if(key&&!other.includes(key))rows.push({topic,q,i})}));host.innerHTML=rows.length?rows.map(r=>`<div class="profile-question-card"><small class="text-indigo-600 font-bold">${escapeHtml(r.topic)} · প্রশ্ন ${toBn(r.i+1)}</small><p class="font-semibold mt-2">${escapeHtml(r.q.question||'')}</p><p class="text-xs text-slate-500 mt-1">অন্য Subject-এর প্রশ্নব্যাংকে মেলেনি</p></div>`).join(''):'<p class="text-sm text-emerald-700 font-semibold">Job Solution-এর সব প্রশ্ন অন্য Subject-এর প্রশ্নব্যাংকে পাওয়া গেছে, অথবা Job Solution-এ কোনো প্রশ্ন নেই।</p>'}
    function enableOfflineSupport(){const el=document.getElementById('offlineStatus');if(!('serviceWorker'in navigator)){el.textContent='এই ব্রাউজারে Service Worker সমর্থিত নয়। GitHub Pages-এর HTTPS লিংক ব্যবহার করুন।';return}if(location.protocol==='file:'){el.textContent='লোকাল file:// মোডে অফলাইন ক্যাশ চালু করা যায় না। GitHub Pages-এ HTML ও sw.js আপলোড করে HTTPS লিংক খুলুন।';return}navigator.serviceWorker.register(new URL('sw.js',location.href)).then(()=>navigator.serviceWorker.ready).then(reg=>{if(reg.active)reg.active.postMessage({type:'CACHE_PAGE',url:location.href});el.textContent='Service Worker রেজিস্টার হয়েছে। অনলাইনে এই পেজটি একবার রিফ্রেশ করে ক্যাশ সম্পন্ন করুন।';showToast('অফলাইন সাপোর্ট রেজিস্টার হয়েছে।','success')}).catch(e=>{el.textContent='অফলাইন সাপোর্ট চালু হয়নি: '+e.message})}
    let dareFireworkAudioContext=null;
    function primeDareFireworkAudio(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;dareFireworkAudioContext=dareFireworkAudioContext||new AC();if(dareFireworkAudioContext.state==='suspended')dareFireworkAudioContext.resume()}catch(e){}}
    function launchDareFireworksSound(){
      try{
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
        dareFireworkAudioContext=dareFireworkAudioContext||new AC();
        const ctx=dareFireworkAudioContext;
        if(ctx.state==='suspended')ctx.resume();
        const started=Date.now();
        const burst=()=>{
          if(Date.now()-started>=5000){clearInterval(timer);return;}
          const now=ctx.currentTime;
          // Short rising whistle followed by a soft crackling burst.
          const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sawtooth';
          osc.frequency.setValueAtTime(520+Math.random()*260,now);
          osc.frequency.exponentialRampToValueAtTime(95,now+0.34);
          gain.gain.setValueAtTime(0.0001,now);gain.gain.exponentialRampToValueAtTime(0.11,now+0.035);gain.gain.exponentialRampToValueAtTime(0.0001,now+0.42);
          osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+0.44);
          for(let k=0;k<5;k++){const pop=ctx.createOscillator(),pg=ctx.createGain(),t=now+0.12+k*0.035;pop.type='triangle';pop.frequency.setValueAtTime(180+Math.random()*900,t);pg.gain.setValueAtTime(0.0001,t);pg.gain.exponentialRampToValueAtTime(0.045,t+0.008);pg.gain.exponentialRampToValueAtTime(0.0001,t+0.09);pop.connect(pg);pg.connect(ctx.destination);pop.start(t);pop.stop(t+0.1);}
        };
        burst();const timer=setInterval(burst,430);setTimeout(()=>clearInterval(timer),5000);
      }catch(e){}
    }
    function launchDareFireworksCanvas(){
      const canvas=document.createElement('canvas');canvas.className='mjs-fireworks';document.body.appendChild(canvas);
      const ctx=canvas.getContext('2d'),dpr=Math.min(window.devicePixelRatio||1,2);
      const resize=()=>{canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};resize();
      const particles=[],colors=['#f43f5e','#f59e0b','#22c55e','#3b82f6','#a855f7','#facc15','#ffffff'];
      const started=performance.now();let lastBurst=0,raf=0;
      function burst(){const x=innerWidth*(.1+Math.random()*.8),y=innerHeight*(.12+Math.random()*.48),color=colors[Math.floor(Math.random()*colors.length)];for(let j=0;j<64;j++){const a=Math.PI*2*j/64,sp=1.5+Math.random()*5.6;particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:55+Math.random()*45,max:100,color})}}
      function paint(now){ctx.clearRect(0,0,innerWidth,innerHeight);if(now-started<5000&&now-lastBurst>360){burst();lastBurst=now;}for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.992;p.life--;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();if(p.life<=0)particles.splice(i,1)}ctx.globalAlpha=1;if(now-started<5000||particles.length)raf=requestAnimationFrame(paint);else canvas.remove()}
      window.addEventListener('resize',resize,{once:true});raf=requestAnimationFrame(paint);
      setTimeout(()=>{if(canvas.isConnected&&particles.length===0)canvas.remove()},6500);
    }
    function loadProfile(){const p=safeJson(MJS_PROFILE_KEY,{});document.getElementById('profileName').value=p.name||'';document.getElementById('profileBio').value=p.bio||'';if(p.photo)document.getElementById('profileAvatarPreview').innerHTML=`<img src="${p.photo}" class="w-full h-full object-cover" alt="প্রোফাইল">`}
    function handleProfilePhoto(e){const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith('image/')){showToast('শুধু ছবি নির্বাচন করুন।','error');return}if(f.size>2*1024*1024){showToast('ছবির আকার ২ MB-এর মধ্যে রাখুন।','warning');return}const r=new FileReader();r.onload=()=>{const p=safeJson(MJS_PROFILE_KEY,{});p.photo=r.result;saveJson(MJS_PROFILE_KEY,p);document.getElementById('profileAvatarPreview').innerHTML=`<img src="${r.result}" class="w-full h-full object-cover" alt="প্রোফাইল">`};r.readAsDataURL(f)}
    function saveProfileInfo(){const p=safeJson(MJS_PROFILE_KEY,{});p.name=document.getElementById('profileName').value.trim();p.bio=document.getElementById('profileBio').value.trim();saveJson(MJS_PROFILE_KEY,p);showToast('প্রোফাইল সংরক্ষণ হয়েছে।','success')}
    function countBankQuestions(){let n=0;Object.values(appState.questionBank.subjects||{}).forEach(s=>Object.values(s.topics||{}).forEach(a=>n+=a.length));return n}
    function renderQuestionManager(){const host=document.getElementById('profileManagerContent');let html=`<div class="text-sm font-bold text-slate-700">মোট ${toBn(countBankQuestions())}টি প্রশ্ন</div>`;Object.entries(appState.questionBank.subjects||{}).forEach(([subj,data])=>Object.entries(data.topics||{}).forEach(([topic,qs])=>{html+=`<div class="border rounded-xl p-3"><div class="font-bold mb-2">${escapeHtml(subj)} / ${escapeHtml(topic)} (${toBn(qs.length)})</div>`;qs.forEach((q,i)=>{html+=`<div class="mjs-question mb-2"><p class="text-sm font-semibold">${toBn(i+1)}. ${escapeHtml(q.question)}</p><p class="text-xs text-slate-500 mt-1">সঠিক উত্তর: ${escapeHtml(q.options?.[q.answerIndex]||'')}</p><div class="flex gap-2 mt-2"><button class="mjs-secondary text-xs" onclick="editQuestion('${encodeURIComponent(subj)}','${encodeURIComponent(topic)}',${i})">Edit</button><button class="bg-rose-50 text-rose-700 rounded-xl px-3 py-2 text-xs font-bold" onclick="deleteQuestion('${encodeURIComponent(subj)}','${encodeURIComponent(topic)}',${i})">Delete</button></div></div>`});html+='</div>'}));host.innerHTML=html}
    function editQuestion(s,t,i){s=decodeURIComponent(s);t=decodeURIComponent(t);const q=appState.questionBank.subjects[s].topics[t][i];document.getElementById('editQuestionSubject').value=s;document.getElementById('editQuestionTopic').value=t;document.getElementById('editQuestionIndex').value=i;document.getElementById('editQuestionText').value=q.question||'';document.getElementById('editQuestionExplanation').value=q.explanation||'';document.getElementById('editQuestionFooter').value=q.footerNote||'';document.getElementById('editQuestionOptions').innerHTML=(q.options||[]).map((o,j)=>`<label class="text-sm font-semibold">অপশন ${toBn(j+1)}<input id="editOption${j}" class="w-full border rounded-xl p-2 mt-1" value="${escapeHtml(o)}"></label>`).join('')+`<label class="sm:col-span-2 text-sm font-semibold">সঠিক উত্তর<select id="editAnswerIndex" class="w-full border rounded-xl p-3 mt-1">${q.options.map((o,j)=>`<option value="${j}" ${j===q.answerIndex?'selected':''}>${toBn(j+1)} — ${escapeHtml(o)}</option>`).join('')}</select></label>`;const m=document.getElementById('questionEditorModal');m.classList.remove('hidden');m.classList.add('flex')}
    function closeQuestionEditor(){const m=document.getElementById('questionEditorModal');m.classList.add('hidden');m.classList.remove('flex')}
    async function saveEditedQuestion(){const s=document.getElementById('editQuestionSubject').value,t=document.getElementById('editQuestionTopic').value,i=Number(document.getElementById('editQuestionIndex').value),q=appState.questionBank.subjects[s].topics[t][i];const question=document.getElementById('editQuestionText').value.trim(),options=q.options.map((_,j)=>document.getElementById('editOption'+j).value.trim());if(!question||options.some(x=>!x)){showToast('প্রশ্ন ও সব অপশন পূরণ করুন।','warning');return}q.question=question;q.options=options;q.answerIndex=Number(document.getElementById('editAnswerIndex').value);q.explanation=document.getElementById('editQuestionExplanation').value.trim();q.footerNote=document.getElementById('editQuestionFooter').value.trim();const cloudSaved=await saveQuestionBank();if(!cloudSaved){showToast('প্রশ্ন আপডেট Supabase-এ সংরক্ষণ হয়নি। উপরের ত্রুটি দেখে আবার চেষ্টা করুন।','warning');return}closeQuestionEditor();renderQuestionManager();updateStatusBar();populateExamSubjects();showToast('প্রশ্ন আপডেট হয়েছে।','success')}
    function deleteQuestion(s,t,i){s=decodeURIComponent(s);t=decodeURIComponent(t);showConfirm('প্রশ্ন মুছে ফেলুন','এই প্রশ্নটি স্থায়ীভাবে মুছে ফেলতে চান?',()=>{appState.questionBank.subjects[s].topics[t].splice(i,1);saveQuestionBank();renderQuestionManager();updateStatusBar();populateExamSubjects();showToast('প্রশ্ন মুছে ফেলা হয়েছে।','success')})}
    function showAddSubject(){const name=prompt('নতুন Subject-এর নাম লিখুন:');if(!name?.trim())return;if(appState.questionBank.subjects[name.trim()]){showToast('এই Subject আগে থেকেই আছে।','warning');return}appState.questionBank.subjects[name.trim()]={topics:{}};appState.questionBank.isDemo=false;appState.questionBank.sourceName='কাস্টম প্রশ্নব্যাংক';saveQuestionBank();updateStatusBar();populateExamSubjects();showToast('নতুন Subject যুক্ত হয়েছে।','success')}
    function showAddHomeCard(){const title=prompt('নতুন Home অপশনের নাম লিখুন:');if(!title?.trim())return;const cards=safeJson(MJS_HOME_KEY,[]);cards.push({title:title.trim()});saveJson(MJS_HOME_KEY,cards);renderCustomCards();showToast('Home অপশন যুক্ত হয়েছে।','success')}
    function mjsEnc(value){return encodeURIComponent(String(value)).replace(/'/g,'%27')}
    function renderCustomCards(){const host=document.getElementById('homeCustomCards');if(!host)return;host.innerHTML=safeJson(MJS_HOME_KEY,[]).map((c,i)=>`<button class="mjs-home-card" onclick="openHomeOption('${mjsEnc(c.title)}')"><span class="mjs-home-icon"><i class="fa-solid fa-star"></i></span><span class="mjs-home-label">${escapeHtml(c.title)}</span><span class="text-xs text-rose-600" onclick="event.stopPropagation();removeHomeCard(${i})">মুছুন</span></button>`).join('')}
    function renderHomeTotalQuestionCount(){const el=document.getElementById('homeTotalQuestionCount');if(el)el.textContent=toBn(countBankQuestions());}
    function saveHomeNoteFromContent(){let option=document.getElementById('contentHomeOption').value.trim();const subject=document.getElementById('contentSubject').value.trim(),topic=document.getElementById('contentTopic').value.trim(),title=(document.getElementById('contentHomeNoteTitle')?.value||'').trim(),content=document.getElementById('contentHomeNote').value.trim();if(!option||!subject||!topic||!content){showToast('অপশন, বিষয়, টপিক ও নোট—সব পূরণ করুন।','warning');return}const cards=safeJson(MJS_HOME_KEY,[]),existingCard=cards.find(x=>String(x.title).toLowerCase()===option.toLowerCase());if(existingCard)option=existingCard.title;else cards.push({title:option});if(!saveJson(MJS_HOME_KEY,cards))return;const notes=safeJson(MJS_HOME_NOTES_KEY,[]);notes.push({id:`note-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,option,subject,topic,title,content,updatedAt:new Date().toISOString()});if(!saveJson(MJS_HOME_NOTES_KEY,notes))return;document.getElementById('contentHomeOption').value='';document.getElementById('contentSubject').value='';document.getElementById('contentTopic').value='';document.getElementById('contentHomeNote').value='';if(document.getElementById('contentHomeNoteTitle'))document.getElementById('contentHomeNoteTitle').value='';renderCustomCards();showToast('Home-এর নোট সংরক্ষণ হয়েছে।','success')}
    function homeNotes(){return safeJson(MJS_HOME_NOTES_KEY,[])}
    function openHomeOption(encodedOption){const option=decodeURIComponent(encodedOption),rows=homeNotes().filter(x=>x.option===option),subjects=[...new Set(rows.map(x=>x.subject))];document.getElementById('featureTitle').textContent=option;document.getElementById('featureDescription').textContent='বিষয় নির্বাচন করুন';document.getElementById('featureContent').innerHTML=`<button class="mjs-secondary mb-3" onclick="switchTab('home')">← Home</button><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${subjects.map(x=>`<button class="subject-card p-5 text-center font-bold" onclick="openHomeSubject('${mjsEnc(option)}','${mjsEnc(x)}')">${escapeHtml(x)}<small class="block text-xs text-slate-500 mt-2">${toBn(rows.filter(r=>r.subject===x).length)}টি টপিক</small></button>`).join('')||'<p class="mjs-panel text-slate-500">এখনো কোনো বিষয় যোগ করা হয়নি।</p>'}</div>`;switchTab('feature')}
    function openHomeSubject(encodedOption,encodedSubject){const option=decodeURIComponent(encodedOption),subject=decodeURIComponent(encodedSubject),rows=homeNotes().filter(x=>x.option===option&&x.subject===subject);document.getElementById('featureTitle').textContent=subject;document.getElementById('featureDescription').textContent=option;document.getElementById('featureContent').innerHTML=`<button class="mjs-secondary mb-3" onclick="openHomeOption('${mjsEnc(option)}')">← ${escapeHtml(option)}</button><div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${rows.map((x,i)=>`<button class="topic-card p-5 text-left font-bold" onclick="openHomeNote('${mjsEnc(option)}','${mjsEnc(subject)}','${encodeURIComponent(x.topic)}','${encodeURIComponent(x.id||String(i))}')"><span class="block text-black" style="color:#000000">${escapeHtml(x.topic)}</span><small class="block text-xs text-slate-500 mt-2">${escapeHtml(x.title||'নোট পড়ুন')}</small></button>`).join('')}</div>`;switchTab('feature')}
    function openHomeNote(encodedOption,encodedSubject,encodedTopic,encodedId=''){const option=decodeURIComponent(encodedOption),subject=decodeURIComponent(encodedSubject),topic=decodeURIComponent(encodedTopic),id=encodedId?decodeURIComponent(encodedId):'',matches=homeNotes().filter(x=>x.option===option&&x.subject===subject&&x.topic===topic),item=(id&&matches.find(x=>x.id===id))||matches[0];if(!item)return;document.getElementById('featureTitle').textContent=item.title||topic;document.getElementById('featureDescription').textContent=option+' · '+subject+' · '+topic;document.getElementById('featureContent').innerHTML=`<button class="mjs-secondary mb-3" onclick="openHomeSubject('${mjsEnc(option)}','${mjsEnc(subject)}')">← ${escapeHtml(subject)}</button><article class="mjs-panel"><h3 class="text-xl font-bold mb-3">${escapeHtml(item.title||topic)}</h3><div class="text-black leading-8" style="color:#000000;white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(item.content)}</div></article>`;switchTab('feature')}
    function removeHomeCard(i){const a=safeJson(MJS_HOME_KEY,[]);a.splice(i,1);saveJson(MJS_HOME_KEY,a);renderCustomCards()}
    function showAddJobItem(){const title=prompt('Job Solution কনটেন্টের শিরোনাম লিখুন:');if(!title?.trim())return;const desc=prompt('সংক্ষিপ্ত বিবরণ লিখুন:')||'';const a=safeJson(MJS_JOB_KEY,[]);a.push({title:title.trim(),description:desc});saveJson(MJS_JOB_KEY,a);renderJobItems();showToast('Job Solution কনটেন্ট যুক্ত হয়েছে।','success')}
    function renderJobItems(){const host=document.getElementById('jobSolutionList');if(!host)return;const topics=appState.questionBank?.subjects?.['Job Solution']?.topics||{};const groups={};Object.entries(topics).forEach(([key,qs])=>{(qs||[]).forEach(q=>{const group=String(q.collectionName||'BCS Question').trim()||'BCS Question';if(!groups[group])groups[group]={topics:{},count:0};const topic=mjsDisplayTopicName(key,qs);if(!groups[group].topics[topic])groups[group].topics[topic]={keys:[],count:0};if(!groups[group].topics[topic].keys.includes(key))groups[group].topics[topic].keys.push(key);groups[group].topics[topic].count++;groups[group].count++;});});const a=safeJson(MJS_JOB_KEY,[]);const cards=Object.entries(groups).sort((x,y)=>x[0].localeCompare(y[0])).map(([g,data])=>`<button class="job-topic-card p-5 text-center font-bold" onclick="openJobGroup('${encodeURIComponent(g)}')"><span class="job-topic-name" style="color:#000000">${escapeHtml(g)}</span><small class="block text-xs text-slate-500 mt-2">${toBn(Object.keys(data.topics).length)}টি Topic · ${toBn(data.count)}টি প্রশ্ন</small></button>`).join('');host.innerHTML=cards+(a.map((x,i)=>`<article class="mjs-panel"><h3 class="font-bold text-lg">${escapeHtml(x.title)}</h3><p class="text-sm text-slate-500 mt-1">${escapeHtml(x.description)}</p><button class="text-xs text-rose-600 mt-3" onclick="removeJobItem(${i})">মুছুন</button></article>`).join(''))||'<div class="mjs-panel text-slate-500">এখনো কোনো কনটেন্ট যোগ করা হয়নি। Profile-এর Content Management থেকে গ্রুপ ও Topic যোগ করুন।</div>'} function openJobGroup(encodedGroup){const group=decodeURIComponent(encodedGroup),host=document.getElementById('jobSolutionList'),topics=appState.questionBank?.subjects?.['Job Solution']?.topics||{},list={};Object.entries(topics).forEach(([key,qs])=>(qs||[]).forEach(q=>{const g=String(q.collectionName||'BCS Question').trim()||'BCS Question';if(g!==group)return;const topic=mjsDisplayTopicName(key,qs);if(!list[topic])list[topic]={keys:[],count:0};if(!list[topic].keys.includes(key))list[topic].keys.push(key);list[topic].count++;}));if(!host)return;const cards=Object.entries(list).map(([topic,data])=>`<button class="job-topic-card p-5 text-center font-bold" onclick="openJobTopic('${encodeURIComponent(data.keys[0])}')"><span class="job-topic-name" style="color:#000000">${escapeHtml(topic)}</span><small class="block text-xs text-slate-500 mt-2">${toBn(data.count)}টি প্রশ্ন</small></button>`).join('');host.innerHTML=`<button class="mjs-secondary mb-3" onclick="renderJobItems()">← সব গ্রুপ</button><h3 class="col-span-full text-lg font-bold mb-2">${escapeHtml(group)}</h3>${cards||'<p class="text-sm text-slate-500">এই গ্রুপে কোনো Topic নেই।</p>'}`} function openJobTopic(encodedKey){const key=decodeURIComponent(encodedKey);switchTab('subjects');appState.selectedSubject='Job Solution';appState.selectedTopic=key;renderSubjectsView();window.scrollTo({top:0,behavior:'smooth'})}
    function removeJobItem(i){const a=safeJson(MJS_JOB_KEY,[]);a.splice(i,1);saveJson(MJS_JOB_KEY,a);renderJobItems()}
    function openFeature(title,desc){document.getElementById('featureTitle').textContent=title;document.getElementById('featureDescription').textContent=desc;switchTab('feature');if(title==='স্টাডি প্ল্যানার')renderStudyPlanner()}

    // Study Planner: daily plan, progress log and weekly/monthly completion statistics.
    const MJS_STUDY_PLAN_KEY='mjs_study_planner_v1';
    let spSelectedDate=localDateKey();
    function localDateKey(d=new Date()){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`}
    function spData(){const d=safeJson(MJS_STUDY_PLAN_KEY,{});return d&&typeof d==='object'?d:{}}
    function spSave(d){saveJson(MJS_STUDY_PLAN_KEY,d)}
    function spDateLabel(key){const d=new Date(key+'T00:00:00');return d.toLocaleDateString('bn-BD',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
    function spDayStats(key,data=spData()){const rows=data[key]||[];const planned=rows.reduce((n,x)=>n+Math.max(0,Number(x.pages)||0),0),done=rows.reduce((n,x)=>n+Math.min(Math.max(0,Number(x.completed)||0),Math.max(0,Number(x.pages)||0)),0);return {rows,planned,done,pct:planned?Math.round(done/planned*100):0}}
    function spRangeStats(days){const data=spData(),today=new Date();today.setHours(0,0,0,0);const start=new Date(today);start.setDate(start.getDate()-days+1);let planned=0,done=0;Object.keys(data).forEach(k=>{const d=new Date(k+'T00:00:00');if(d>=start&&d<=today){const st=spDayStats(k,data);planned+=st.planned;done+=st.done}});return {planned,done,pct:planned?Math.round(done/planned*100):0,missed:planned?100-Math.round(done/planned*100):0}}
    function spPie(stats){const done=stats.pct,missed=100-done;return `<div class="sp-pie" style="background:conic-gradient(#16a36a 0 ${done}%,#f2b84b ${done}% 100%)"><div class="sp-pie-label"><div class="text-2xl">${toBn(done)}%</div><div class="text-xs text-slate-500">সম্পন্ন</div></div></div><div class="sp-legend"><span><i class="sp-dot" style="background:#16a36a"></i>পড়েছি ${toBn(done)}%</span><span><i class="sp-dot" style="background:#f2b84b"></i>পড়িনি ${toBn(missed)}%</span></div><p class="text-xs text-center text-slate-500 mt-2">মোট ${toBn(stats.planned)} পৃষ্ঠা · সম্পন্ন ${toBn(stats.done)} পৃষ্ঠা</p>`}
    function renderStudyPlanner(){
      spSelectedDate=localDateKey();const data=spData(),today=spDayStats(spSelectedDate,data);
      const prior=Object.keys(data).filter(k=>k<spSelectedDate).sort().reverse();
      const host=document.getElementById('featureContent');if(!host)return;
      host.innerHTML=`<div class="study-planner-wrap">
        <section class="sp-card">
          <div class="flex items-center justify-between gap-3 flex-wrap"><div><h3 class="font-extrabold text-xl text-slate-800">আজকের পড়াশোনার চার্ট</h3><p class="text-sm text-slate-500 mt-1">${spDateLabel(spSelectedDate)}</p></div><span class="rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-sm font-bold">${toBn(today.pct)}% সম্পন্ন</span></div>
          <div class="grid grid-cols-3 gap-2 mt-4 text-center"><div class="rounded-xl bg-slate-50 p-3"><b class="block text-xl">${toBn(today.rows.length)}</b><small class="text-slate-500">বিষয়/টাস্ক</small></div><div class="rounded-xl bg-slate-50 p-3"><b class="block text-xl">${toBn(today.planned)}</b><small class="text-slate-500">মোট পৃষ্ঠা</small></div><div class="rounded-xl bg-emerald-50 p-3"><b class="block text-xl text-emerald-700">${toBn(today.done)}</b><small class="text-slate-500">পড়েছি</small></div></div>
          <div class="h-3 bg-amber-100 rounded-full overflow-hidden mt-4"><div class="h-full bg-emerald-500 rounded-full" style="width:${today.pct}%"></div></div>
          <button class="sp-primary w-full mt-4" onclick="spOpenTodayPlan()">Today Plan</button>
        </section>
        <section class="sp-card"><h3 class="font-extrabold text-lg mb-3">Preview — আগের দিনের পড়াশোনা</h3>
          ${prior.length?prior.map(k=>{const st=spDayStats(k,data);return `<button class="sp-day mb-2 flex items-center justify-between gap-3" onclick="spShowDate('${k}')"><span><b class="block">${spDateLabel(k)}</b><small class="text-slate-500">${toBn(st.rows.length)}টি বিষয় · ${toBn(st.done)}/${toBn(st.planned)} পৃষ্ঠা পড়া</small></span><span class="font-extrabold text-emerald-700">${toBn(st.pct)}%</span></button>`}).join(''):'<p class="text-sm text-slate-500">আগের দিনের কোনো পড়ার তথ্য নেই। Today Plan থেকে পড়ার পরিকল্পনা যোগ করুন।</p>'}
        </section>
        <section class="sp-card"><h3 class="font-extrabold text-lg mb-4">রুটিন অনুযায়ী পড়ার অগ্রগতি</h3><div class="grid sm:grid-cols-2 gap-6"><div><h4 class="text-center font-bold mb-3">সাপ্তাহিক গড়</h4>${spPie(spRangeStats(7))}</div><div><h4 class="text-center font-bold mb-3">মাসিক গড়</h4>${spPie(spRangeStats(30))}</div></div></section>
      </div>`;
    }
    function spOpenTodayPlan(){spSelectedDate=localDateKey();spRenderPlanEditor(spSelectedDate)}
    function spShowDate(key){spSelectedDate=key;spRenderPlanEditor(key,true)}
    function spRenderPlanEditor(key,readOnly=false){const data=spData(),st=spDayStats(key,data),subjects=Object.keys(appState.questionBank?.subjects||{}).sort();const host=document.getElementById('featureContent');document.getElementById('featureTitle').textContent='Today Plan';document.getElementById('featureDescription').textContent=spDateLabel(key);host.innerHTML=`<div class="sp-card space-y-4">
      <div class="flex items-center justify-between gap-2"><h3 class="font-extrabold text-lg">${readOnly?'দিনের পড়ার বিবরণ':'আজকের পড়ার তালিকা'}</h3><button class="sp-action" onclick="renderStudyPlanner()">← Planner</button></div>
      ${!readOnly?`<div class="grid sm:grid-cols-2 gap-3"><label class="text-sm font-semibold">বিষয়<select id="spSubject" class="sp-input mt-1"><option value="">বিষয় লিখুন/নির্বাচন করুন</option>${subjects.map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('')}</select></label><label class="text-sm font-semibold">বিষয়/টপিকের নাম<input id="spTopic" class="sp-input mt-1" placeholder="যেমন: বাংলা ব্যাকরণ"></label><label class="text-sm font-semibold">কত পৃষ্ঠা পড়ব?<input id="spPages" type="number" min="1" step="1" class="sp-input mt-1" placeholder="যেমন: ২০"></label><label class="text-sm font-semibold">কত পৃষ্ঠা পড়েছি?<input id="spCompleted" type="number" min="0" step="1" value="0" class="sp-input mt-1"></label></div><button class="sp-primary w-full" onclick="spAddTask('${key}')">+ পড়ার তালিকায় যোগ করুন</button>`:''}
      <div class="space-y-3">${st.rows.length?st.rows.map((x,i)=>`<article class="sp-entry"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><b>${escapeHtml(x.subject||'')}</b><p class="text-sm text-slate-600">${escapeHtml(x.topic||'')}</p></div><span class="text-sm font-bold text-emerald-700">${toBn(Math.min(x.completed||0,x.pages||0))}/${toBn(x.pages)} পৃষ্ঠা</span></div>${!readOnly?`<div class="flex items-center gap-2 mt-3"><label class="text-xs text-slate-500 flex-1">পড়া হয়েছে (পৃষ্ঠা)<input class="sp-input mt-1" type="number" min="0" max="${Number(x.pages)||0}" value="${Number(x.completed)||0}" onchange="spUpdateTask('${key}',${i},this.value)"></label><button class="text-rose-600 text-xs font-bold px-2" onclick="spDeleteTask('${key}',${i})">মুছুন</button></div>`:`<div class="h-2 bg-amber-100 rounded-full overflow-hidden mt-3"><div class="h-full bg-emerald-500" style="width:${x.pages?Math.min(100,(x.completed||0)/x.pages*100):0}%"></div></div>`}</article>`).join(''):'<p class="text-sm text-slate-500">এই তারিখে কোনো পড়ার তালিকা যোগ করা হয়নি।</p>'}</div>
      <div class="rounded-xl bg-slate-50 p-3 text-sm flex justify-between gap-3"><b>মোট অগ্রগতি</b><b class="text-emerald-700">${toBn(st.done)} / ${toBn(st.planned)} পৃষ্ঠা (${toBn(st.pct)}%)</b></div>
      </div>`}
    function spAddTask(key){const subject=document.getElementById('spSubject').value.trim(),topic=document.getElementById('spTopic').value.trim(),pages=Math.floor(Number(document.getElementById('spPages').value)),completed=Math.floor(Number(document.getElementById('spCompleted').value)||0);const name=topic||subject;if(!name||!Number.isFinite(pages)||pages<1||completed<0){showToast('বিষয়/টপিক এবং সঠিক পৃষ্ঠা সংখ্যা দিন।','warning');return}const d=spData();d[key]=d[key]||[];d[key].push({subject:subject||name,topic:topic||'',pages,completed:Math.min(completed,pages),createdAt:new Date().toISOString()});spSave(d);spRenderPlanEditor(key)}
    function spUpdateTask(key,index,value){const d=spData(),x=d[key]?.[index];if(!x)return;x.completed=Math.min(Math.max(0,Math.floor(Number(value)||0)),Math.max(0,Number(x.pages)||0));spSave(d);spRenderPlanEditor(key)}
    function spDeleteTask(key,index){const d=spData();if(!d[key])return;d[key].splice(index,1);if(!d[key].length)delete d[key];spSave(d);spRenderPlanEditor(key)}
    function downloadCompleteBackup(){try{const localSnapshot={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!==STORAGE_KEY)localSnapshot[k]=localStorage.getItem(k)}}catch(storageReadError){console.warn('Some browser storage keys could not be read.',storageReadError)}const payload={questionBank:appState.questionBank,profile:safeJson(MJS_PROFILE_KEY,{}),home:safeJson(MJS_HOME_KEY,[]),homeNotes:safeJson(MJS_HOME_NOTES_KEY,[]),jobs:safeJson(MJS_JOB_KEY,[]),uploadedTxt:safeJson(MJS_UPLOAD_KEY,[]),practiceAnswers:appState.practiceAnswers||{},localStorageSnapshot:localSnapshot,backupCreatedAt:new Date().toISOString()};const data=JSON.stringify(payload).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');let html='<!DOCTYPE html>\n'+(window.mjsSnapshotHtml?window.mjsSnapshotHtml():document.documentElement.outerHTML);
      // The exported copy must not inherit the currently open Backup/Profile panel.
      html=html.replace(/(<section\b[^>]*id=["']view-(?:subjects|exam|upload|job|feature)["'][^>]*class=["'])([^"']*)(["'][^>]*>)/i,
        (m,a,c,z)=>a+(c.split(/\s+/).filter(x=>x&&x!=='hidden').concat('hidden').join(' '))+z);
      html=html.replace(/(<section\b[^>]*id=["']view-home["'][^>]*class=["'])([^"']*)(["'][^>]*>)/i,
        (m,a,c,z)=>a+c.split(/\s+/).filter(x=>x&&x!=='hidden').join(' ')+z);
      html=html.replace(/(<section\b[^>]*class=["'][^"']*profile-subpanel[^"']*["'][^>]*class=["'])([^"']*)(["'][^>]*>)/gi,m=>m);
      html=html.replace(/(<section\b[^>]*id=["']profilePanel-[^"']+["'][^>]*class=["'])([^"']*)(["'][^>]*>)/gi,
        (m,a,c,z)=>a+(c.split(/\s+/).filter(x=>x&&x!=='hidden').concat('hidden').join(' '))+z);
      html=html.replace(/(<(?:section|div)\b[^>]*class=["'])([^"']*\bprofile-hero\b[^"']*)(["'][^>]*>)/gi,
        (m,a,c,z)=>a+c.split(/\s+/).filter(x=>x&&x!=='hidden').join(' ')+z);
      html=html.replace(/(<(?:section|div)\b[^>]*class=["'])([^"']*\bprofile-tools-grid\b[^"']*)(["'][^>]*>)/gi,
        (m,a,c,z)=>a+c.split(/\s+/).filter(x=>x&&x!=='hidden').join(' ')+z);const boot=`<script id="mjs-backup-seed">window.MJS_BACKUP_DATA=${data};try{Object.entries(window.MJS_BACKUP_DATA.localStorageSnapshot||{}).forEach(([k,v])=>localStorage.setItem(k,v));localStorage.setItem('${MJS_PROFILE_KEY}',JSON.stringify(window.MJS_BACKUP_DATA.profile));localStorage.setItem('${MJS_HOME_KEY}',JSON.stringify(window.MJS_BACKUP_DATA.home));localStorage.setItem('${MJS_HOME_NOTES_KEY}',JSON.stringify(window.MJS_BACKUP_DATA.homeNotes||[]));localStorage.setItem('${MJS_JOB_KEY}',JSON.stringify(window.MJS_BACKUP_DATA.jobs));localStorage.setItem('${MJS_UPLOAD_KEY}',JSON.stringify(window.MJS_BACKUP_DATA.uploadedTxt));localStorage.setItem('mjs_practice_answers_v1',JSON.stringify(window.MJS_BACKUP_DATA.practiceAnswers));sessionStorage.setItem('mjs_ui_state_v1',JSON.stringify({activeTab:'home',selectedSubject:null,selectedTopic:null,practiceMode:'quiz',profilePanel:null,scrollY:0}));localStorage.removeItem('mjs_exam_state_v1');}catch(e){console.warn('Embedded backup data remains available.',e)}<\/script>`;html=html.replace('<head>','<head>'+boot);const blob=new Blob([html],{type:'text/html;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='index.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);showToast('সম্পূর্ণ Duplicate Backup HTML ডাউনলোড শুরু হয়েছে।','success')}catch(e){console.error(e);showToast('ব্যাকআপ তৈরি করা যায়নি।','error')}}
    let mjsIgnoreNextHistory=false;
    function mjsPushRoute(){
      if(mjsIgnoreNextHistory)return;
      const routeState={mjsRoute:true,tab:appState.activeTab,panel:mjsCurrentProfilePanel};
      try{
        // Keep the file:// URL unchanged, but still add an in-page history entry.
        // This lets Android's Back button trigger popstate instead of closing the tab.
        if(location.protocol==='file:') history.pushState(routeState,'');
        else history.pushState(routeState,'',`#${appState.activeTab}${mjsCurrentProfilePanel?'-'+mjsCurrentProfilePanel:''}`);
      }catch(e){console.warn('Navigation history update failed:',e)}
    }
    function switchTab(tabName,fromHistory=false){appState.activeTab=tabName;if(!fromHistory)mjsPushRoute();saveMjsUiState();const views=['home','subjects','exam','upload','job','feature','stopwatch','suggestions'];views.forEach(t=>{const v=document.getElementById('view-'+t);if(v)v.classList.toggle('hidden',t!==tabName)});document.querySelectorAll('.mjs-nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tabName));document.body.classList.toggle('mjs-home',tabName==='home');const header=document.querySelector('body>header');if(header)header.style.display=tabName==='home'?'block':'none';document.getElementById('dataStatusBar')?.classList.toggle('hidden',tabName!=='subjects');if(tabName==='subjects')renderSubjectsView();if(tabName==='exam'&&!appState.exam.active)populateExamSubjects();if(tabName==='upload'){loadProfile();renderQuestionManager();updateCloudButton();}if(tabName==='job')renderJobItems();if(tabName==='home'){renderCustomCards();renderHomeTotalQuestionCount();}if(tabName==='feature'&&document.getElementById('featureTitle')?.textContent==='স্টাডি প্ল্যানার')renderStudyPlanner();window.scrollTo({top:0,behavior:'smooth'})}
    function restoreMjsRoute(route){mjsIgnoreNextHistory=true;const tab=['home','subjects','exam','upload','job','feature','stopwatch'].includes(route?.tab)?route.tab:'home';switchTab(tab,true);if(tab==='upload'&&route?.panel)openProfilePanel(route.panel,true);else if(tab==='upload')closeProfilePanels(true);mjsIgnoreNextHistory=false;}
    window.addEventListener('popstate',e=>{const st=e.state||{};restoreMjsRoute(st.mjsRoute?st:{tab:'home',panel:null});});
    let mjsLastY=window.scrollY;window.addEventListener('scroll',()=>{const nav=document.getElementById('mjsBottomNav');if(!nav)return;const y=window.scrollY;if(y>mjsLastY+5&&y>70)nav.classList.add('is-hidden');else if(y<mjsLastY-5)nav.classList.remove('is-hidden');mjsLastY=y},{passive:true});


    window.addEventListener('pagehide',()=>{saveMjsUiState();saveMjsExamState()});
    window.addEventListener('scroll',()=>{if(window.__mjsScrollSaveTimer)return;window.__mjsScrollSaveTimer=setTimeout(()=>{window.__mjsScrollSaveTimer=null;saveMjsUiState()},250)},{passive:true});

    // ===== Profile workflows, all-subject preparation and Do-or-Die game =====
    function openProfilePanel(name,fromHistory=false){if(!getProfileAdminState()&&name!=='offline'){showToast('এই অপশন ব্যবহার করতে Admin Login করুন।','warning');return}closeProfilePanels(true);mjsCurrentProfilePanel=name;const p=document.getElementById('profilePanel-'+name);if(p)p.classList.remove('hidden');document.body.classList.add('mjs-profile-popup-open');saveMjsUiState();if(name==='modify'){populateProfileSubjectSelect();searchQuestionsInProfile()}if(name==='errors')renderErrorRejectedQuestions();if(name==='upload')updateContentCategoryUI();if(name==='content'){renderUploadedFileList();renderJobUploadDeleteControls();}if(name==='backup'){document.getElementById('backupQuestionCount').textContent=toBn(countBankQuestions());document.getElementById('backupFileCount').textContent=toBn(safeJson(MJS_UPLOAD_KEY,[]).length)}if(name==='offline'){const el=document.getElementById('offlineStatus');if(el)el.textContent=('serviceWorker'in navigator)?(location.protocol==='file:'?'GitHub Pages-এ HTTPS থেকে খুলুন।':'Service Worker সমর্থিত। চালু/যাচাই করুন।'):'এই ব্রাউজারে Service Worker সমর্থিত নয়।'} }
    function closeProfilePanels(fromHistory=false){document.querySelectorAll('.profile-subpanel').forEach(x=>x.classList.add('hidden'));mjsCurrentProfilePanel=null;document.body.classList.remove('mjs-profile-popup-open');saveMjsUiState()}
    function populateProfileSubjectSelect(){const el=document.getElementById('modifySubjectSelect');if(!el)return;const old=el.value;el.innerHTML='<option value="">বিষয় নির্বাচন করুন</option>'+Object.keys(appState.questionBank.subjects||{}).sort().map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('');if(old&&appState.questionBank.subjects[old])el.value=old;profileSubjectChanged()}
    function profileSubjectChanged(){const s=document.getElementById('modifySubjectSelect').value,el=document.getElementById('modifyTopicSelect');el.innerHTML='<option value="">টপিক নির্বাচন করুন</option>';if(s)Object.keys(appState.questionBank.subjects[s]?.topics||{}).sort().forEach(t=>el.insertAdjacentHTML('beforeend',`<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`));searchQuestionsInProfile()}
    function profileTopicChanged(){searchQuestionsInProfile()}
    function searchQuestionsInProfile(){const host=document.getElementById('profileQuestionResults');if(!host)return;const s=document.getElementById('modifySubjectSelect')?.value||'',t=document.getElementById('modifyTopicSelect')?.value||'',term=(document.getElementById('modifyQuestionSearch')?.value||'').trim().toLowerCase();if(!term&&!s){host.innerHTML='<p class="text-sm font-bold text-slate-600 mb-2">সব Subject</p>'+Object.keys(appState.questionBank.subjects||{}).map(x=>`<button class="topic-card w-full p-4 text-left font-bold mb-2" onclick="selectModifySubject('${encodeURIComponent(x)}')">${escapeHtml(x)}<small class="block text-xs text-slate-500 mt-1">${toBn(Object.values(appState.questionBank.subjects[x].topics||{}).reduce((n,a)=>n+a.length,0))}টি প্রশ্ন</small></button>`).join('');return}if(!term&&s&&!t){const ts=Object.keys(appState.questionBank.subjects[s]?.topics||{});host.innerHTML='<p class="text-sm font-bold text-slate-600 mb-2">'+escapeHtml(s)+' — Topics</p>'+ts.map(x=>`<button class="topic-card w-full p-4 text-left font-bold mb-2" onclick="selectModifyTopic('${encodeURIComponent(x)}')">${escapeHtml(x)}<small class="block text-xs text-slate-500 mt-1">${toBn((appState.questionBank.subjects[s].topics[x]||[]).length)}টি প্রশ্ন</small></button>`).join('');return}let rows=[];Object.entries(appState.questionBank.subjects||{}).forEach(([sn,sd])=>{if(s&&sn!==s)return;Object.entries(sd.topics||{}).forEach(([tn,qs])=>{if(t&&tn!==t)return;qs.forEach((q,i)=>{const num=String(i+1),qtext=String(q.question||'');if(!term||num===term||num.includes(term)||qtext.toLowerCase().includes(term))rows.push({sn,tn,i,q})})})});host.innerHTML=rows.length?rows.map(r=>`<article class="profile-question-card"><div class="text-xs text-indigo-600 font-bold">${escapeHtml(r.sn)} / ${escapeHtml(r.tn)} · প্রশ্ন ${toBn(r.i+1)}</div><p class="font-semibold mt-2">${escapeHtml(r.q.question||'')}</p><p class="text-xs text-slate-500 mt-1">সঠিক উত্তর: ${escapeHtml(r.q.options?.[r.q.answerIndex]||'')}</p><div class="flex gap-2 mt-3"><button class="mjs-secondary text-xs" onclick="editQuestion('${encodeURIComponent(r.sn)}','${encodeURIComponent(r.tn)}',${r.i})">Edit</button><button class="bg-rose-50 text-rose-700 rounded-xl px-3 py-2 text-xs font-bold" onclick="deleteQuestion('${encodeURIComponent(r.sn)}','${encodeURIComponent(r.tn)}',${r.i})">Delete</button></div></article>`).join(''):'<p class="text-sm text-slate-500">কোনো প্রশ্ন পাওয়া যায়নি।</p>'} function selectModifySubject(x){document.getElementById('modifySubjectSelect').value=decodeURIComponent(x);profileSubjectChanged()} function selectModifyTopic(x){document.getElementById('modifyTopicSelect').value=decodeURIComponent(x);profileTopicChanged()}
    function renderQuestionManager(){searchQuestionsInProfile()}
    let mjsExpandedUploadSubject = null;
    function renderUploadedFileList(){
      const host=document.getElementById('uploadedFileList');if(!host)return;
      const files=safeJson(MJS_UPLOAD_KEY,[]);
      const grouped={};
      files.forEach(f=>{const subject=(f.subject||'অন্যান্য').trim();let topic=(f.topic||String(f.name||'TXT file').replace(/\.txt$/i,'')).trim();if(subject==='Job Solution')topic=mjsDecodeJobTopicMeta(topic).topic;if(!grouped[subject])grouped[subject]={};if(!grouped[subject][topic])grouped[subject][topic]=[];grouped[subject][topic].push(f)});
      const subjects=Object.keys(grouped).sort((a,b)=>a.localeCompare(b,'bn'));
      host.innerHTML=subjects.length?subjects.map((subject,idx)=>{
        const topics=Object.keys(grouped[subject]);
        const expanded=mjsExpandedUploadSubject===subject;
        const qCount=Object.values(appState.questionBank.subjects?.[subject]?.topics||{}).reduce((n,qs)=>n+(qs||[]).length,0);
        return `<section class="border border-slate-200 rounded-xl overflow-hidden bg-white mb-2">
          <div class="flex items-center gap-2 p-3 bg-slate-50">
            <button type="button" class="flex-1 min-w-0 text-left flex items-center gap-2 font-bold text-sm text-slate-800" onclick="toggleUploadedSubject('${encodeURIComponent(subject)}')"><i class="fa-solid fa-folder ${expanded?'text-amber-500':'text-indigo-500'}"></i><span class="truncate">${escapeHtml(subject)}</span><span class="text-xs font-medium text-slate-500">${toBn(topics.length)}টি টপিক</span><i class="fa-solid fa-chevron-${expanded?'up':'down'} text-xs ml-auto"></i></button>
            <button type="button" class="shrink-0 text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg px-3 py-2 text-xs font-bold" onclick="deleteUploadedSubject(event,'${encodeURIComponent(subject)}')"><i class="fa-solid fa-trash-can mr-1"></i>বিষয় ডিলেট</button>
          </div>
          ${expanded?`<div class="p-2 space-y-2">${topics.map(topic=>`<div class="flex items-center gap-2 border rounded-lg p-2"><div class="min-w-0 flex-1"><b class="text-sm block truncate text-black" style="color:#000000">${escapeHtml(topic)}</b><small class="text-xs text-slate-500">${toBn(grouped[subject][topic].length)}টি ফাইল · ${toBn((appState.questionBank.subjects?.[subject]?.topics?.[topic]||[]).length)}টি প্রশ্ন</small></div><button type="button" class="text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg px-3 py-2 text-xs font-bold" onclick="deleteUploadedTopic(event,'${encodeURIComponent(subject)}','${encodeURIComponent(topic)}')">টপিক ডিলেট</button></div>`).join('')}</div>`:''}
        </section>`;
      }).join(''):'<p class="text-sm text-slate-500">এখনো কোনো TXT ফাইল আপলোড করা হয়নি।</p>';
    }
    let mjsJobUploadGroupsCache={};
    function getJobUploadGroups(){
      const topics=appState.questionBank?.subjects?.['Job Solution']?.topics||{},groups={};
      Object.entries(topics).forEach(([key,arr])=>(arr||[]).forEach(q=>{
        const group=String(q.collectionName||'BCS Question').trim()||'BCS Question';
        const topic=String(q.topicName||key.replace(/^__JOB_GROUP__/,''));
        if(!groups[group])groups[group]={};
        if(!groups[group][topic])groups[group][topic]=0;
        groups[group][topic]++;
      }));
      return groups;
    }
    async function renderJobUploadDeleteControls(){
      const groupSel=document.getElementById('uploadJobGroupSelect'),topicSel=document.getElementById('uploadJobTopicSelect');
      if(!groupSel||!topicSel)return;
      const current=groupSel.value,localGroups=getJobUploadGroups(),groups={};
      groupSel.innerHTML='<option value="">গ্রুপ লোড হচ্ছে...</option>';
      try{
        let start=0;const size=1000;
        while(true){
          const url=MJS_SB_URL+'/rest/v1/question_bank?select=topic,collection_name&subject=eq.'+encodeURIComponent('Job Solution')+'&order=topic.asc';
          const response=await fetch(url,{headers:{apikey:MJS_SB_KEY,Range:`${start}-${start+size-1}`,'Range-Unit':'items'}});
          if(!response.ok)throw new Error('Supabase response '+response.status);
          const batch=await response.json();if(!Array.isArray(batch))throw new Error('Invalid Job Solution data');
          batch.forEach(row=>{
            const group=String(row.collection_name||'').trim()||'BCS Question';
            const topic=String(row.topic||'সাধারণ').trim()||'সাধারণ';
            if(!groups[group])groups[group]={};
            groups[group][topic]=(groups[group][topic]||0)+1;
          });
          if(batch.length<size)break;
          start+=size;if(start>100000)break;
        }
      }catch(error){console.warn('Could not load Job Solution groups for delete manager:',error);Object.assign(groups,localGroups);}
      mjsJobUploadGroupsCache=groups;
      const names=Object.keys(groups).sort((a,b)=>a.localeCompare(b,'bn'));
      groupSel.innerHTML='<option value="">'+(names.length?'গ্রুপ নির্বাচন করুন':'কোনো গ্রুপ পাওয়া যায়নি')+'</option>'+names.map(g=>`<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('');
      if(names.includes(current))groupSel.value=current;
      renderJobUploadTopicOptions();
    }
    function renderJobUploadTopicOptions(){
      const group=document.getElementById('uploadJobGroupSelect')?.value||'',topicSel=document.getElementById('uploadJobTopicSelect');if(!topicSel)return;
      const topics=group?(mjsJobUploadGroupsCache[group]||getJobUploadGroups()[group]||{}):{};
      const names=Object.keys(topics).sort((a,b)=>a.localeCompare(b,'bn'));
      topicSel.innerHTML='<option value="">'+(group?(names.length?'Topic নির্বাচন করুন':'এই গ্রুপে Topic নেই'):'আগে গ্রুপ নির্বাচন করুন')+'</option>'+names.map(t=>`<option value="${escapeHtml(t)}">${escapeHtml(t)} (${toBn(topics[t])}টি)</option>`).join('');topicSel.disabled=!group||!names.length;
    }
    async function deleteSelectedJobGroup(){
      const group=document.getElementById('uploadJobGroupSelect')?.value||'';if(!group){showToast('আগে একটি গ্রুপ নির্বাচন করুন।','warning');return}
      const count=Object.values(mjsJobUploadGroupsCache[group]||getJobUploadGroups()[group]||{}).reduce((a,b)=>a+b,0);
      showConfirm('Job Solution গ্রুপ ডিলেট',`“${group}” গ্রুপের ${toBn(count)}টি প্রশ্নসহ সব Topic ডিলেট হবে। নিশ্চিত?`,async()=>{
        try{
          if(typeof window.mjsCloudDeleteJobItems!=='function')throw new Error('Supabase delete function পাওয়া যায়নি।');
          await window.mjsCloudDeleteJobItems(group,null);
          const topics=appState.questionBank?.subjects?.['Job Solution']?.topics||{};
          Object.keys(topics).forEach(key=>{topics[key]=(topics[key]||[]).filter(q=>(String(q.collectionName||'BCS Question').trim()||'BCS Question')!==group);if(!topics[key].length)delete topics[key]});
          await writeQuestionBankToDb(appState.questionBank);
          document.getElementById('uploadJobGroupSelect').value='';renderJobUploadDeleteControls();renderUploadedFileList();renderQuestionManager();updateStatusBar();populateExamSubjects('Job Solution');renderJobItems();showToast(`“${group}” গ্রুপটি Supabase থেকেও ডিলেট হয়েছে।`,'success');
        }catch(error){console.error(error);showToast('ডিলেট করা যায়নি: '+(error.message||'Supabase error'),'error')}
      });
    }
    async function deleteSelectedJobTopic(){
      const group=document.getElementById('uploadJobGroupSelect')?.value||'',topic=document.getElementById('uploadJobTopicSelect')?.value||'';
      if(!group||!topic){showToast('গ্রুপ ও Topic দুটোই নির্বাচন করুন।','warning');return}
      const count=(mjsJobUploadGroupsCache[group]||getJobUploadGroups()[group]||{})[topic]||0;
      showConfirm('Job Solution Topic ডিলেট',`“${group}” গ্রুপের “${topic}” Topic-এর ${toBn(count)}টি প্রশ্ন ডিলেট হবে। নিশ্চিত?`,async()=>{
        try{
          if(typeof window.mjsCloudDeleteJobItems!=='function')throw new Error('Supabase delete function পাওয়া যায়নি।');
          await window.mjsCloudDeleteJobItems(group,topic);
          const topics=appState.questionBank?.subjects?.['Job Solution']?.topics||{};
          Object.keys(topics).forEach(key=>{topics[key]=(topics[key]||[]).filter(q=>!((String(q.collectionName||'BCS Question').trim()||'BCS Question')===group&&String(q.topicName||key)===topic));if(!topics[key].length)delete topics[key]});
          await writeQuestionBankToDb(appState.questionBank);
          renderJobUploadDeleteControls();renderUploadedFileList();renderQuestionManager();updateStatusBar();populateExamSubjects('Job Solution');renderJobItems();showToast(`“${topic}” Topic Supabase থেকেও ডিলেট হয়েছে।`,'success');
        }catch(error){console.error(error);showToast('ডিলেট করা যায়নি: '+(error.message||'Supabase error'),'error')}
      });
    }
    function toggleUploadedSubject(encodedSubject){const subject=decodeURIComponent(encodedSubject);mjsExpandedUploadSubject=mjsExpandedUploadSubject===subject?null:subject;renderUploadedFileList()}
    function deleteUploadedSubject(event,encodedSubject){event.stopPropagation();const subject=decodeURIComponent(encodedSubject);const topicCount=Object.keys(appState.questionBank.subjects?.[subject]?.topics||{}).length;showConfirm('সম্পূর্ণ বিষয় ডিলেট করুন',`“${subject}” বিষয় এবং এর ${toBn(topicCount)}টি টপিকসহ সব প্রশ্ন ডিলেট হবে। নিশ্চিত?`,()=>{delete appState.questionBank.subjects[subject];Object.keys(appState.practiceAnswers||{}).forEach(k=>{if(k.startsWith(subject+'::'))delete appState.practiceAnswers[k]});const files=safeJson(MJS_UPLOAD_KEY,[]).filter(f=>f.subject!==subject);saveJson(MJS_UPLOAD_KEY,files);if(appState.selectedSubject===subject){appState.selectedSubject=null;appState.selectedTopic=null}saveQuestionBank();saveJson('mjs_practice_answers_v1',appState.practiceAnswers);mjsExpandedUploadSubject=null;renderUploadedFileList();renderQuestionManager();updateStatusBar();populateExamSubjects();renderSubjectsView();showToast(`“${subject}” বিষয়টি সম্পূর্ণ ডিলেট হয়েছে।`,'success')})}
    function deleteUploadedTopic(event,encodedSubject,encodedTopic){event.stopPropagation();const subject=decodeURIComponent(encodedSubject),topic=decodeURIComponent(encodedTopic);const count=(appState.questionBank.subjects?.[subject]?.topics?.[topic]||[]).length;showConfirm('টপিক ডিলেট করুন',`“${subject}” থেকে “${topic}” টপিকের ${toBn(count)}টি প্রশ্ন ডিলেট হবে। নিশ্চিত?`,()=>{if(appState.questionBank.subjects?.[subject]?.topics)delete appState.questionBank.subjects[subject].topics[topic];Object.keys(appState.practiceAnswers||{}).forEach(k=>{if(k.startsWith(`${subject}::${topic}::`))delete appState.practiceAnswers[k]});const files=safeJson(MJS_UPLOAD_KEY,[]).filter(f=>!(f.subject===subject&&f.topic===topic));saveJson(MJS_UPLOAD_KEY,files);saveQuestionBank();saveJson('mjs_practice_answers_v1',appState.practiceAnswers);renderUploadedFileList();renderQuestionManager();updateStatusBar();populateExamSubjects(subject);if(appState.selectedSubject===subject&&appState.selectedTopic===topic){appState.selectedTopic=null;renderSubjectsView()}showToast(`“${topic}” টপিকটি ডিলেট হয়েছে।`,'success')})}
    function deleteUploadedFile(i){const a=safeJson(MJS_UPLOAD_KEY,[]);const f=a[i];if(!f)return;deleteUploadedTopic({stopPropagation(){}},encodeURIComponent(f.subject||''),encodeURIComponent(f.topic||''))}
    function getExistingJobGroups(){
      const groups=new Set();
      const topics=appState.questionBank?.subjects?.['Job Solution']?.topics||{};
      Object.values(topics).forEach(arr=>(arr||[]).forEach(q=>{
        // Older Job Solution rows were saved before collection_name existed; treat them as BCS Question.
        const name=String(q.collectionName||'').trim()||'BCS Question';
        groups.add(name);
      }));
      return [...groups].sort((a,b)=>a.localeCompare(b));
    }
    async function refreshJobGroupOptions(){
      const sel=document.getElementById('contentJobGroupSelect');if(!sel)return;
      const current=sel.value;sel.innerHTML='<option value="">গ্রুপ লোড হচ্ছে...</option>';
      const groups=new Set(getExistingJobGroups());
      try{
        let start=0;const size=1000;
        while(true){
          const url=MJS_SB_URL+'/rest/v1/question_bank?select=collection_name&subject=eq.'+encodeURIComponent('Job Solution')+'&order=collection_name.asc.nullslast';
          const response=await fetch(url,{headers:{apikey:MJS_SB_KEY,Range:`${start}-${start+size-1}`,'Range-Unit':'items'}});
          if(!response.ok)throw new Error('Supabase response '+response.status);
          const batch=await response.json();if(!Array.isArray(batch))throw new Error('Invalid group data');
          batch.forEach(row=>{const name=String(row.collection_name||'').trim()||'BCS Question';groups.add(name)});
          if(batch.length<size)break;start+=size;if(start>100000)break;
        }
      }catch(error){console.warn('Job Solution groups could not be refreshed from Supabase:',error);}
      const sorted=[...groups].sort((a,b)=>a.localeCompare(b));
      sel.innerHTML='<option value="">'+(sorted.length?'গ্রুপ নির্বাচন করুন':'কোনো গ্রুপ পাওয়া যায়নি')+'</option>'+sorted.map(g=>`<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('');
      if(sorted.includes(current))sel.value=current;
    }
    function toggleNewJobGroupField(){const input=document.getElementById('contentJobGroupNew'),sel=document.getElementById('contentJobGroupSelect');if(input&&sel&&sel.value)input.value='';}
    function syncJobGroupChoice(){const sel=document.getElementById('contentJobGroupSelect');if(sel&&document.getElementById('contentJobGroupNew')?.value.trim())sel.value='';}
    function getSelectedJobGroup(){return (document.getElementById('contentJobGroupNew')?.value||'').trim()||(document.getElementById('contentJobGroupSelect')?.value||'').trim()}
    function updateContentCategoryUI(){const category=document.getElementById('contentCategory')?.value||'question',isHome=category==='home',isJob=category==='job';const subjectWrap=document.getElementById('contentSubjectWrap'),subjectInput=document.getElementById('contentSubject'),optionWrap=document.getElementById('contentHomeOptionWrap'),topicWrap=document.getElementById('contentTopicWrap'),groupWrap=document.getElementById('contentJobGroupWrap'),groupInput=document.getElementById('contentJobGroupSelect'),txtWrap=document.getElementById('contentTxtUploadWrap'),noteWrap=document.getElementById('contentHomeNoteWrap'),hint=document.getElementById('contentCategoryHint');if(subjectWrap)subjectWrap.classList.toggle('hidden',isJob);if(subjectInput){subjectInput.required=category==='question'||isHome;if(isJob)subjectInput.value=''}if(optionWrap)optionWrap.classList.toggle('hidden',!isHome);if(groupWrap)groupWrap.classList.toggle('hidden',!isJob);if(groupInput)groupInput.required=false;if(isJob)refreshJobGroupOptions();if(topicWrap)topicWrap.classList.toggle('hidden',false);if(txtWrap)txtWrap.classList.toggle('hidden',isHome);if(noteWrap)noteWrap.classList.toggle('hidden',!isHome);if(hint)hint.classList.toggle('hidden',isHome);const topic=document.getElementById('contentTopic');if(topic)topic.placeholder=isHome?'যেমন: গুরুত্বপূর্ণ নোট':isJob?'যেমন: বিসিএস-৫১':'যেমন: বিসিএস-৫১'}

    let profileRejectedQuestions=rejectedQuestions;
    async function uploadProfileTxts(event){if(typeof window.mjsCloudIsAdmin==='function'&&!window.mjsCloudIsAdmin()){showToast('প্রশ্ন Supabase-এ যোগ করতে আগে Admin Login করুন।','warning');return}const files=Array.from(event.target.files||[]);event.target.value='';if(!files.length)return;const subj=document.getElementById('profileTxtSubject').value.trim();if(!subj){showToast('আগে বিষয়ের নাম লিখুন।','warning');return}let added=0,qsCount=0;const originals=safeJson(MJS_UPLOAD_KEY,[]);for(const file of files){if(!/\.txt$/i.test(file.name))continue;const topic=(document.getElementById('profileTxtTopic').value.trim()&&files.length===1?document.getElementById('profileTxtTopic').value.trim():file.name.replace(/\.txt$/i,''));try{const raw=await file.text();const rejected=[];const parsed=parseTxtQuestions(raw,subj,topic,rejected);if(parsed.length){addTopicQuestionsToSubject(subj,topic,parsed);originals.push({name:file.name,subject:subj,topic});added++;qsCount+=parsed.length}rejected.forEach(q=>profileRejectedQuestions.push({...q,fileName:file.name,subject:subj,topic}));if(!parsed.length&&!rejected.length)profileRejectedQuestions.push({fileName:file.name,subject:subj,topic,question:'',options:[],rawAnswer:'',reason:'প্রশ্নের কাঠামো শনাক্ত করা যায়নি। ফাইলের লেখা দেখে প্রশ্নটি হাতে লিখুন।'});}catch(err){console.error(err);profileRejectedQuestions.push({fileName:file.name,subject:subj,topic,question:'',options:[],rawAnswer:'',reason:'ফাইল পড়তে সমস্যা হয়েছে।'})}}saveJson(MJS_UPLOAD_KEY,originals);appState.questionBank.isDemo=false;appState.questionBank.sourceName='কাস্টম প্রশ্নব্যাংক';const cloudSaved=await saveQuestionBank();if(!cloudSaved){const st=document.getElementById('profileTxtStatus');if(st)st.textContent='Supabase-এ সংরক্ষণ হয়নি। Admin Login ও ত্রুটি পরীক্ষা করুন।';showToast('প্রশ্নগুলো Supabase-এ সংরক্ষণ হয়নি।','warning');return}if(profileRejectedQuestions.length){await persistRejectedQuestions();openProfilePanel('errors')}document.getElementById('profileTxtStatus').textContent=`${toBn(added)}টি ফাইল · ${toBn(qsCount)}টি প্রশ্ন যুক্ত হয়েছে · ${toBn(profileRejectedQuestions.length)}টি প্রশ্ন যুক্ত হয়নি।`;renderProfileRejectedQuestions();renderQuestionManager();renderUploadedFileList();updateStatusBar();populateExamSubjects(subj);showToast(added?`${toBn(qsCount)}টি প্রশ্ন যুক্ত হয়েছে; ${toBn(profileRejectedQuestions.length)}টি সংশোধনের জন্য দেখানো হয়েছে।`:'কোনো প্রশ্ন স্বয়ংক্রিয়ভাবে যুক্ত হয়নি। নিচে দেখে সংশোধন করুন।',profileRejectedQuestions.length?'warning':added?'success':'error')}
    function renderProfileRejectedQuestions(){renderErrorRejectedQuestions()}
    function removeProfileRejectedQuestion(i){removeRejectedQuestion(i)}
    function addCorrectedProfileQuestion(i){addCorrectedRejectedQuestion(i)}
    let contentRejectedQuestions = rejectedQuestions;
    function renderContentRejectedQuestions(){renderErrorRejectedQuestions()}
    function removeContentRejectedQuestion(i){removeRejectedQuestion(i)}
    function addCorrectedContentQuestion(i){addCorrectedRejectedQuestion(i)}
    async function uploadContentManagedTxts(event){
      const files=Array.from(event.target.files||[]);event.target.value='';if(!files.length)return;
      const category=document.getElementById('contentCategory').value;
      const subjectInput=document.getElementById('contentSubject');
      const subject=category==='job'?'Job Solution':subjectInput.value.trim();
      const baseTopic=document.getElementById('contentTopic').value.trim();
      const jobGroup=getSelectedJobGroup();
      if(category==='question'&&!subject){showToast('Subject-এর নাম লিখুন।','warning');return}
      if(category==='job'&&!jobGroup){showToast('আগের গ্রুপ নির্বাচন করুন অথবা নতুন গ্রুপের নাম লিখুন।','warning');return}
      if(category!=='job'&&!baseTopic){showToast('নতুন Topic-এর নাম লিখুন।','warning');return}
      if(typeof window.mjsCloudIsAdmin==='function'&&!window.mjsCloudIsAdmin()){showToast('প্রশ্ন যোগ করতে আগে Admin Login করুন।','warning');return}
      const status=document.getElementById('contentTxtStatus');if(status)status.textContent='ফাইল পড়া হচ্ছে…';
      let added=0,totalQuestions=0,failed=0;const records=safeJson(MJS_UPLOAD_KEY,[]);
      for(const file of files){
        if(!/\.txt$/i.test(file.name))continue;
        try{
          const raw=await file.text();const fileTopic=file.name.replace(/\.txt$/i,'').trim();
          const topic=category==='job'?(files.length===1?(baseTopic||fileTopic):fileTopic):(files.length===1?baseTopic:fileTopic);
          if(category==='job'&&files.length===1){const topicInput=document.getElementById('contentTopic');if(topicInput)topicInput.value=topic}
          const rejected=[];const parsed=parseTxtQuestions(raw,subject,topic,rejected);
          if(parsed.length){
            let bankTopic=topic;
            if(category==='job'){
              bankTopic='__JOB_GROUP__'+encodeURIComponent(jobGroup)+'::'+encodeURIComponent(topic);
              parsed.forEach(q=>{q.collectionName=jobGroup;q.topicName=topic;});
            }
            addTopicQuestionsToSubject(subject,bankTopic,parsed);records.push({name:file.name,subject,topic,collectionName:category==='job'?jobGroup:'',category:category==='job'?'job':'question'});added++;totalQuestions+=parsed.length;
          }
          rejected.forEach(q=>contentRejectedQuestions.push({...q,fileName:file.name,subject,topic,collectionName:category==='job'?jobGroup:''}));
          if(!parsed.length&&!rejected.length)contentRejectedQuestions.push({fileName:file.name,subject,topic,collectionName:category==='job'?jobGroup:'',question:'',options:[],rawAnswer:'',reason:'প্রশ্নের কাঠামো শনাক্ত করা যায়নি। ফাইলের লেখা দেখে প্রশ্নটি হাতে লিখুন।'});
        }catch(err){console.error('Content TXT upload failed:',err);contentRejectedQuestions.push({fileName:file.name,subject,topic:file.name.replace(/\.txt$/i,''),collectionName:category==='job'?jobGroup:'',question:'',options:[],reason:'ফাইল পড়তে সমস্যা হয়েছে।'});}
      }
      const saved=saveJson(MJS_UPLOAD_KEY,records);
      if(!saved){if(status)status.textContent='স্টোরেজে জায়গা না থাকায় ফাইলের তালিকা সংরক্ষণ হয়নি।';}
      appState.questionBank.isDemo=false;appState.questionBank.sourceName=category==='job'?'Job Solution কনটেন্ট':'কাস্টম প্রশ্নব্যাংক';const cloudSaved=await saveQuestionBank();if(!cloudSaved){if(status)status.textContent='Supabase-এ সংরক্ষণ হয়নি। Admin Login ও ত্রুটি পরীক্ষা করুন।';showToast('প্রশ্নগুলো Supabase-এ সংরক্ষণ হয়নি।','warning');return}updateStatusBar();populateExamSubjects(subject);renderQuestionManager();renderUploadedFileList();if(category==='job')renderJobItems();
      if(status)status.textContent=`${toBn(added)}টি ফাইল · ${toBn(totalQuestions)}টি প্রশ্ন যুক্ত হয়েছে · ${toBn(contentRejectedQuestions.length)}টি প্রশ্ন যুক্ত হয়নি।`;
      if(contentRejectedQuestions.length){await persistRejectedQuestions();openProfilePanel('errors')}
      if(added){document.getElementById('contentTopic').value='';if(category==='job'){const ng=document.getElementById('contentJobGroupNew');if(ng)ng.value='';refreshJobGroupOptions();const gs=document.getElementById('contentJobGroupSelect');if(gs)gs.value=jobGroup;}showToast(`${toBn(totalQuestions)}টি প্রশ্ন যুক্ত হয়েছে; ${toBn(contentRejectedQuestions.length)}টি সংশোধনের জন্য দেখানো হয়েছে।`,'success')}
      else showToast('কোনো প্রশ্ন স্বয়ংক্রিয়ভাবে যুক্ত হয়নি। নিচে দেখে সংশোধন করুন।',contentRejectedQuestions.length?'warning':'error');
    }
    let prepSelections=[{subject:'',topics:[]}], prepSelectedPool=[];
    function startAllSubjectPreparation(){const names=Object.keys(appState.questionBank.subjects||{});if(!names.length){showToast('প্রশ্নব্যাংকে কোনো বিষয় নেই।','warning');return}prepSelections=[{subject:'',topics:[]}];switchTab('feature');renderPrepWizard()}
    function renderPrepWizard(){const title=document.getElementById('featureTitle'),desc=document.getElementById('featureDescription'),host=document.getElementById('featureContent');title.textContent='প্রস্তুতি';desc.textContent='বিষয় নির্বাচন করে এক বা একাধিক টপিক বেছে নিন';const subjects=Object.keys(appState.questionBank.subjects||{}).sort();host.innerHTML=`<div class="space-y-4">${prepSelections.map((sel,idx)=>{const topics=sel.subject?Object.keys(appState.questionBank.subjects[sel.subject]?.topics||{}).sort():[];return `<div class="mjs-panel space-y-3"><div class="font-bold text-lg">বিষয় ${toBn(idx+1)}</div><select class="w-full border rounded-xl p-3" onchange="prepChooseSubject(${idx},this.value)"><option value="">বিষয় নির্বাচন করুন</option>${subjects.map(n=>`<option value="${escapeHtml(n)}" ${sel.subject===n?'selected':''}>${escapeHtml(n)}</option>`).join('')}</select>${sel.subject?`<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${topics.map(t=>{const n=(appState.questionBank.subjects[sel.subject].topics[t]||[]).length;return `<label class="flex items-center gap-3 border rounded-xl p-3 bg-white"><input type="checkbox" ${sel.topics.includes(t)?'checked':''} onchange="prepToggleTopic(${idx},'${encodeURIComponent(t)}',this.checked)" class="w-5 h-5"><span class="flex-1 font-semibold">${escapeHtml(t)}</span><small class="text-slate-500">${toBn(n)}টি</small></label>`}).join('')||'<p class="text-sm text-slate-500">এই বিষয়ে এখনো টপিক নেই।</p>'}</div>`:''}</div>`}).join('')}
      <div class="grid grid-cols-2 gap-3"><button class="rounded-2xl border-2 border-slate-200 bg-white p-4 font-bold text-lg shadow-[0_6px_0_#dce2e9]" onclick="addPrepSubject()">+ আরেকটি বিষয়</button><button class="rounded-2xl bg-emerald-700 text-white p-4 font-bold text-lg shadow-[0_6px_0_#075b3c]" onclick="startInstantPrep()">অনুশীলন</button></div>
      <button class="w-full rounded-2xl bg-emerald-700 text-white p-5 font-bold text-xl shadow-[0_7px_0_#075b3c]" onclick="openPrepSettings()">ইনস্ট্যান্ট প্র্যাকটিস</button></div>`}
    function prepChooseSubject(i,v){prepSelections[i]={subject:v,topics:[]};renderPrepWizard()}
    function prepToggleTopic(i,t,checked){t=decodeURIComponent(t);if(checked&&!prepSelections[i].topics.includes(t))prepSelections[i].topics.push(t);if(!checked)prepSelections[i].topics=prepSelections[i].topics.filter(x=>x!==t)}
    function addPrepSubject(){const used=prepSelections.map(x=>x.subject).filter(Boolean);const next=Object.keys(appState.questionBank.subjects||{}).find(x=>!used.includes(x));prepSelections.push({subject:next||'',topics:[]});renderPrepWizard()}
    function getPrepPool(){const pool=[];prepSelections.forEach(sel=>{if(!sel.subject)return;const topics=appState.questionBank.subjects[sel.subject]?.topics||{};const chosen=sel.topics;chosen.forEach(t=>(topics[t]||[]).forEach(q=>pool.push({...q,subjectName:sel.subject,topicName:t}))) });return pool}
    let prepStudyPool=[],prepStudyAnswers={},prepStudyShowAnswers=false;
     function startInstantPrep(){const pool=getPrepPool();if(!pool.length){showToast('কমপক্ষে একটি বিষয় ও অন্তত একটি টপিক টিক দিন।','warning');return}startPrepStudy(pool)}
     function startPrepStudy(pool){prepStudyPool=pool.slice();prepStudyAnswers={};prepStudyShowAnswers=false;renderPrepStudy()}
     function togglePrepStudyAnswers(){prepStudyShowAnswers=!prepStudyShowAnswers;renderPrepStudy()}
     function answerPrepStudy(qIndex,optionIndex){if(prepStudyShowAnswers||prepStudyAnswers[qIndex]!==undefined)return;prepStudyAnswers[qIndex]=optionIndex;renderPrepStudy()}
     function renderPrepStudy(){const title=document.getElementById('featureTitle'),desc=document.getElementById('featureDescription'),host=document.getElementById('featureContent');title.textContent='অনুশীলন';desc.textContent=`নির্বাচিত টপিকের ${toBn(prepStudyPool.length)}টি প্রশ্ন পড়ুন ও উত্তর মিলিয়ে নিন`;const toggle=prepStudyShowAnswers?'উত্তর লুকান':'উত্তর দেখান';host.innerHTML=`<div class="sticky top-2 z-40 mb-4 flex justify-end"><button onclick="togglePrepStudyAnswers()" class="rounded-xl px-5 py-3 bg-indigo-700 text-white font-bold shadow-lg border-2 border-white">${toggle}</button></div><div class="space-y-4">${prepStudyPool.map((q,idx)=>{const chosen=prepStudyAnswers[idx],answered=chosen!==undefined;const reveal=prepStudyShowAnswers||answered;const options=(q.options||[]).map((opt,i)=>{let style='border-slate-200 bg-white hover:border-indigo-300 text-slate-700';let icon='';if(reveal&&i===q.answerIndex){style='border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';icon='<i class="fa-solid fa-circle-check text-emerald-600 ml-auto"></i>'}else if(answered&&i===chosen&&chosen!==q.answerIndex){style='border-rose-500 bg-rose-50 text-rose-950 font-semibold';icon='<i class="fa-solid fa-circle-xmark text-rose-600 ml-auto"></i>'}return `<button type="button" onclick="answerPrepStudy(${idx},${i})" ${reveal?'disabled':''} class="w-full text-left p-3.5 rounded-xl border flex items-center gap-3 ${style}"><span class="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold">${bnOptionLabels[i]||toBn(i+1)}</span><span class="text-sm sm:text-base">${escapeHtml(opt)}</span>${icon}</button>`}).join('');return `<article class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"><div class="flex items-center gap-2 mb-3"><span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">প্রশ্ন ${toBn(idx+1)}</span>${renderExamNoteBadge(q.examNote)}</div><h3 class="font-bold text-base sm:text-lg leading-relaxed mb-4">${escapeHtml(q.question)}</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">${options}</div>${reveal?renderDetailedExplanationBox(q):''}</article>`}).join('')}</div>`}
    function openPrepSettings(){prepSelectedPool=getPrepPool();if(!prepSelectedPool.length){showToast('কমপক্ষে একটি বিষয় ও অন্তত একটি টপিক টিক দিন।','warning');return}const host=document.getElementById('featureContent');document.getElementById('featureTitle').textContent='প্র্যাকটিস সেটিংস';document.getElementById('featureDescription').textContent=`নির্বাচিত টপিক থেকে ${toBn(prepSelectedPool.length)}টি প্রশ্ন পাওয়া গেছে`;host.innerHTML=`<div class="mjs-panel space-y-4"><label class="block font-bold">পরীক্ষার সময়<select id="prepDuration" class="mt-2 w-full border rounded-xl p-3"><option value="0">সময় ছাড়া</option><option value="10">১০ মিনিট</option><option value="20">২০ মিনিট</option><option value="30">৩০ মিনিট</option><option value="60" selected>৬০ মিনিট</option><option value="90">৯০ মিনিট</option></select></label><label class="flex items-center justify-between gap-3 border rounded-xl p-4"><span><b>নেগেটিভ মার্কিং</b><small class="block text-slate-500">প্রতি ভুল উত্তরে ০.৫০ নম্বর কাটা হবে</small></span><input id="prepNegative" type="checkbox" class="w-5 h-5"></label><label class="block font-bold">প্রশ্নের সংখ্যা<input id="prepCount" type="number" min="1" max="${prepSelectedPool.length}" value="${prepSelectedPool.length}" class="mt-2 w-full border rounded-xl p-3"></label><button class="w-full rounded-2xl bg-emerald-700 text-white p-4 font-bold text-lg" onclick="beginPrepExam()">পরীক্ষা শুরু করুন</button><button class="w-full mjs-secondary" onclick="renderPrepWizard()">বিষয়/টপিক পরিবর্তন</button></div>`}
    let prepExamState=null;
    function beginPrepExam(){const rawCount=parseInt(document.getElementById('prepCount').value,10);const count=Math.max(1,Math.min(prepSelectedPool.length,Number.isFinite(rawCount)&&rawCount>0?rawCount:prepSelectedPool.length));const mins=parseInt(document.getElementById('prepDuration').value,10)||0;const neg=document.getElementById('prepNegative').checked;startPrepExam(prepSelectedPool,mins,neg,count)}
    function startPrepExam(pool,minutes,negative,count){const qs=shuffleArray(pool).slice(0,count||pool.length);if(!qs.length){showToast('প্রশ্ন পাওয়া যায়নি।','warning');return}if(prepExamState?.timer)clearInterval(prepExamState.timer);prepExamState={questions:qs,answers:{},minutes,remaining:minutes*60,negative:!!negative,timer:null,startedAt:Date.now(),finished:false};renderPrepExamPage();if(minutes>0){prepExamState.timer=setInterval(()=>{if(!prepExamState||prepExamState.finished)return;prepExamState.remaining=Math.max(0,prepExamState.remaining-1);const el=document.getElementById('prepExamTimer');if(el)el.textContent=toBn(`${String(Math.floor(prepExamState.remaining/60)).padStart(2,'0')}:${String(prepExamState.remaining%60).padStart(2,'0')}`);if(prepExamState.remaining<=0){clearInterval(prepExamState.timer);showToast('সময় শেষ! পরীক্ষা স্বয়ংক্রিয়ভাবে জমা হয়েছে।','warning');submitPrepExam(true)}},1000)}window.scrollTo({top:0,behavior:'smooth'})}
    function renderPrepExamPage(){const title=document.getElementById('featureTitle'),desc=document.getElementById('featureDescription'),host=document.getElementById('featureContent');title.textContent='ইনস্ট্যান্ট প্র্যাকটিস — পরীক্ষা';desc.textContent=`${toBn(prepExamState.questions.length)}টি প্রশ্ন · নেগেটিভ মার্কিং ${prepExamState.negative?'চালু':'বন্ধ'}`;const time=prepExamState.minutes>0?toBn(`${String(Math.floor(prepExamState.remaining/60)).padStart(2,'0')}:${String(prepExamState.remaining%60).padStart(2,'0')}`):'সময় ছাড়া';host.innerHTML=`<div class="sticky top-1 z-40 bg-white/95 backdrop-blur border rounded-2xl p-3 mb-4 flex flex-wrap justify-between items-center gap-3 shadow"><div class="font-bold">উত্তর দিয়েছেন: <span id="prepExamAnswered">০</span> / ${toBn(prepExamState.questions.length)}</div><div class="flex items-center gap-2"><span id="prepExamTimer" class="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 font-bold">${time}</span><button onclick="submitPrepExam(false)" class="rounded-xl bg-emerald-700 text-white px-4 py-2.5 font-bold">পরীক্ষা জমা দিন</button></div></div><div class="space-y-4">${prepExamState.questions.map((q,idx)=>`<article class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"><div class="flex flex-wrap justify-between gap-2 mb-3"><span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">প্রশ্ন ${toBn(idx+1)}</span><small class="text-slate-500">${escapeHtml(q.subjectName||'')} · ${escapeHtml(mjsShowTopic(q.topicName||''))}</small></div><h3 class="font-bold text-base sm:text-lg leading-relaxed mb-4">${escapeHtml(q.question||'')}</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">${(q.options||[]).map((opt,i)=>`<button type="button" id="prepExamQ${idx}O${i}" onclick="selectPrepExamOption(${idx},${i})" class="w-full text-left p-3.5 rounded-xl border ${prepExamState.answers[idx]===i?'border-indigo-600 bg-indigo-50 text-indigo-950 font-semibold':'border-slate-200 bg-white hover:border-indigo-300'}"><span class="font-bold mr-2">${bnOptionLabels[i]||toBn(i+1)}.</span>${escapeHtml(opt)}</button>`).join('')}</div></article>`).join('')}</div><button onclick="submitPrepExam(false)" class="w-full mt-5 rounded-2xl bg-emerald-700 text-white p-4 font-bold text-lg">পরীক্ষা জমা দিন</button><button onclick="openPrepSettings()" class="w-full mt-3 mjs-secondary">সেটিংসে ফিরে যান</button>`}
    function selectPrepExamOption(qi,oi){if(!prepExamState||prepExamState.finished)return;prepExamState.answers[qi]=oi;const counter=document.getElementById('prepExamAnswered');if(counter)counter.textContent=toBn(Object.keys(prepExamState.answers).length);const q=prepExamState.questions[qi];(q.options||[]).forEach((_,i)=>{const b=document.getElementById(`prepExamQ${qi}O${i}`);if(b)b.className=`w-full text-left p-3.5 rounded-xl border ${i===oi?'border-indigo-600 bg-indigo-50 text-indigo-950 font-semibold':'border-slate-200 bg-white hover:border-indigo-300'}`})}
    function submitPrepExam(auto=false){if(!prepExamState||prepExamState.finished)return;if(!auto&&!confirm('আপনি কি পরীক্ষা জমা দিতে চান?'))return;prepExamState.finished=true;if(prepExamState.timer)clearInterval(prepExamState.timer);const qs=prepExamState.questions,answers=prepExamState.answers;let correct=0,wrong=0,unanswered=0;qs.forEach((q,i)=>{if(answers[i]===undefined)unanswered++;else if(answers[i]===q.answerIndex)correct++;else wrong++});const score=correct-(prepExamState.negative?wrong*0.5:0);renderPrepExamResult({correct,wrong,unanswered,score,total:qs.length})}
    function renderPrepExamResult(result){const host=document.getElementById('featureContent');document.getElementById('featureTitle').textContent='ইনস্ট্যান্ট প্র্যাকটিস — রেজাল্ট';document.getElementById('featureDescription').textContent='পরীক্ষার ফলাফল ও উত্তরপত্র প্রিভিউ';const fmt=n=>toBn(Number.isInteger(n)?String(n):n.toFixed(2));host.innerHTML=`<div class="bg-white rounded-2xl border shadow-sm overflow-hidden mb-5"><div class="bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-center p-6"><div class="text-sm opacity-90">পরীক্ষার ফলাফল</div><div class="text-4xl font-extrabold my-2">${fmt(result.score)} / ${toBn(result.total)}</div><div class="text-sm opacity-90">${prepExamState.negative?'প্রতি ভুল উত্তরে ০.৫০ নম্বর কাটা হয়েছে':'নেগেটিভ মার্কিং বন্ধ ছিল'}</div></div><div class="grid grid-cols-3 gap-2 p-4 text-center"><div class="rounded-xl bg-emerald-50 p-3"><b class="block text-2xl text-emerald-700">${toBn(result.correct)}</b><small>সঠিক</small></div><div class="rounded-xl bg-rose-50 p-3"><b class="block text-2xl text-rose-700">${toBn(result.wrong)}</b><small>ভুল</small></div><div class="rounded-xl bg-slate-100 p-3"><b class="block text-2xl">${toBn(result.unanswered)}</b><small>উত্তর দেননি</small></div></div></div><div class="flex flex-wrap gap-2 mb-4"><button onclick="renderPrepWizard()" class="rounded-xl bg-indigo-700 text-white px-4 py-3 font-bold">প্রস্তুতিতে ফিরুন</button><button onclick="openPrepSettings()" class="rounded-xl border px-4 py-3 font-bold">আবার পরীক্ষা দিন</button></div><h3 class="font-bold text-lg mb-3">উত্তরপত্র প্রিভিউ</h3><div class="space-y-4">${prepExamState.questions.map((q,i)=>{const chosen=prepExamState.answers[i],ok=chosen===q.answerIndex;return `<article class="bg-white rounded-2xl border p-5"><div class="flex justify-between gap-2 mb-3"><b>প্রশ্ন ${toBn(i+1)}</b><span class="text-xs font-bold ${chosen===undefined?'text-slate-500':ok?'text-emerald-700':'text-rose-700'}">${chosen===undefined?'অনুত্তরিত':ok?'সঠিক':'ভুল'}</span></div><h4 class="font-bold mb-3">${escapeHtml(q.question||'')}</h4><div class="space-y-2">${(q.options||[]).map((o,j)=>{const isAnswer=j===q.answerIndex,isChosen=j===chosen;return `<div class="rounded-xl border p-3 ${isAnswer?'border-emerald-500 bg-emerald-50 text-emerald-900':isChosen?'border-rose-500 bg-rose-50 text-rose-900':'border-slate-200'}">${bnOptionLabels[j]||toBn(j+1)}. ${escapeHtml(o)} ${isAnswer?'✓ সঠিক উত্তর':isChosen?'✕ আপনার উত্তর':''}</div>`}).join('')}</div>${renderDetailedExplanationBox(q)}</article>`}).join('')}</div>`;window.scrollTo({top:0,behavior:'smooth'})}
    function startMockTest(){
      const pool=[];
      Object.entries(appState.questionBank.subjects||{}).forEach(([sn,sd])=>{Object.entries(sd.topics||{}).forEach(([tn,qs])=>{(qs||[]).forEach(q=>pool.push({...q,subjectName:sn,topicName:tn}));});});
      if(pool.length<100){showToast(`মক টেস্টের জন্য ১০০টি প্রশ্ন প্রয়োজন। বর্তমানে সব বিষয় মিলিয়ে ${toBn(pool.length)}টি প্রশ্ন আছে।`,'warning');return}
      mockTestQuestions=shuffleArray(pool).slice(0,100);mockTestAnswers={};mockTestRemaining=3600;mockTestInterval=null;mockTestFinished=false;
      switchTab('feature');renderMockTest();
      mockTestInterval=setInterval(()=>{if(mockTestFinished)return;mockTestRemaining--;const el=document.getElementById('mockTestTimer');if(el)el.textContent=mockTestTimeText(mockTestRemaining);if(mockTestRemaining<=0)submitMockTest(true)},1000);
    }
    let mockTestQuestions=[],mockTestAnswers={},mockTestRemaining=3600,mockTestInterval=null,mockTestFinished=false;
    function mockTestTimeText(sec){return `${toBn(Math.floor(sec/60)).toString().padStart(2,'০')}:${toBn(sec%60).toString().padStart(2,'০')}`}
    function selectMockTestAnswer(qi,oi){if(mockTestFinished)return;mockTestAnswers[qi]=oi;const el=document.getElementById('mockTestAnswered');if(el)el.textContent=toBn(Object.keys(mockTestAnswers).length);document.querySelectorAll(`[data-mock-q="${qi}"]`).forEach((b,i)=>{b.classList.toggle('border-indigo-600',i===oi);b.classList.toggle('bg-indigo-50',i===oi)})}
    function renderMockTest(){
      const title=document.getElementById('featureTitle'),desc=document.getElementById('featureDescription'),host=document.getElementById('featureContent');title.textContent='মক টেস্ট';desc.textContent='সকল বিষয় থেকে নির্বাচিত ১০০টি প্রশ্ন · সময় ৬০ মিনিট';
      host.innerHTML=`<div class="sticky top-2 z-40 bg-white rounded-2xl border border-slate-200 shadow-lg p-3 mb-4 flex items-center justify-between gap-3"><div><div class="text-xs text-slate-500">সময় বাকি</div><div id="mockTestTimer" class="text-xl font-extrabold text-rose-600">${mockTestTimeText(mockTestRemaining)}</div></div><div class="text-right"><div class="text-xs text-slate-500">উত্তর দিয়েছেন</div><div class="font-bold"><span id="mockTestAnswered">${toBn(Object.keys(mockTestAnswers).length)}</span> / ১০০</div></div></div><div class="space-y-4">${mockTestQuestions.map((q,idx)=>`<article class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"><div class="flex flex-wrap gap-2 items-center mb-3"><span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">প্রশ্ন ${toBn(idx+1)}</span><span class="text-xs text-slate-500">${escapeHtml(q.subjectName||'')}</span>${mjsAdminQuestionActions(q)}${window.mjsReportButton(q)}</div><h3 class="font-bold text-base sm:text-lg leading-relaxed mb-4">${escapeHtml(q.question||'')}</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">${(q.options||[]).map((opt,i)=>`<button type="button" data-mock-q="${idx}" onclick="selectMockTestAnswer(${idx},${i})" class="w-full text-left p-3.5 rounded-xl border ${mockTestAnswers[idx]===i?'border-indigo-600 bg-indigo-50':'border-slate-200 bg-white'} flex items-center gap-3"><span class="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold">${bnOptionLabels[i]||toBn(i+1)}</span><span class="text-sm sm:text-base">${escapeHtml(opt)}</span></button>`).join('')}</div></article>`).join('')}</div><button onclick="submitMockTest(false)" class="w-full mt-5 rounded-2xl bg-emerald-700 text-white p-4 font-bold text-lg shadow-[0_6px_0_#075b3c]">পরীক্ষা জমা দিন</button>`;
    }
    function submitMockTest(auto){if(mockTestFinished)return;mockTestFinished=true;if(mockTestInterval){clearInterval(mockTestInterval);mockTestInterval=null}let correct=0,wrong=0,unanswered=0;mockTestQuestions.forEach((q,i)=>{const a=mockTestAnswers[i];if(a===undefined)unanswered++;else if(a===q.answerIndex)correct++;else wrong++});const host=document.getElementById('featureContent');document.getElementById('featureTitle').textContent='মক টেস্টের ফলাফল';document.getElementById('featureDescription').textContent=auto?'সময় শেষ হওয়ায় পরীক্ষা স্বয়ংক্রিয়ভাবে জমা হয়েছে।':'আপনার পরীক্ষা সফলভাবে জমা হয়েছে।';host.innerHTML=`<div class="mjs-panel text-center mb-5"><div class="text-3xl font-extrabold text-indigo-700">${toBn(correct)} / ১০০</div><p class="font-bold mt-2">আপনার প্রাপ্ত নম্বর</p><div class="grid grid-cols-3 gap-2 mt-4"><div class="rounded-xl bg-emerald-50 p-3"><b class="text-emerald-700">${toBn(correct)}</b><small class="block">সঠিক</small></div><div class="rounded-xl bg-rose-50 p-3"><b class="text-rose-700">${toBn(wrong)}</b><small class="block">ভুল</small></div><div class="rounded-xl bg-slate-100 p-3"><b>${toBn(unanswered)}</b><small class="block">উত্তর দেননি</small></div></div></div><div class="space-y-4">${mockTestQuestions.map((q,idx)=>{const a=mockTestAnswers[idx];return `<article class="bg-white rounded-2xl border border-slate-200 p-5"><div class="flex flex-wrap items-center gap-2 font-bold mb-3"><span>প্রশ্ন ${toBn(idx+1)} · ${a===undefined?'উত্তর নেই':a===q.answerIndex?'সঠিক':'ভুল'}</span>${mjsAdminQuestionActions(q)}${window.mjsReportButton(q)}</div><p class="font-semibold mb-3">${escapeHtml(q.question||'')}</p><div class="space-y-2">${(q.options||[]).map((o,i)=>`<div class="rounded-xl border p-3 ${i===q.answerIndex?'border-emerald-500 bg-emerald-50 text-emerald-900':i===a?'border-rose-500 bg-rose-50 text-rose-900':'border-slate-200'}">${bnOptionLabels[i]||toBn(i+1)}. ${escapeHtml(o)} ${i===q.answerIndex?'✓':''}</div>`).join('')}</div>${renderDetailedExplanationBox(q)}</article>`}).join('')}</div><button onclick="startMockTest()" class="w-full mt-5 rounded-2xl bg-indigo-700 text-white p-4 font-bold">আবার মক টেস্ট দিন</button><button onclick="switchTab('home')" class="w-full mt-3 mjs-secondary">হোমে ফিরে যান</button>`;window.scrollTo({top:0,behavior:'smooth'})}

        let dareQuestions=[],dareIndex=0,dareWindowStart=0,dareScore=0,dareDone=false,dareAnswers={},dareShiftTimer=null;
    const dareCardArt=["dare-card-1.webp", "dare-card-2.webp"];
    function startDareGame(first){
      const pool=[];
      Object.entries(appState.questionBank.subjects||{}).forEach(([sn,sd])=>Object.entries(sd.topics||{}).forEach(([tn,qs])=>qs.forEach(q=>pool.push({...q,subjectName:sn,topicName:tn}))));
      if(!pool.length&&!first){showToast('প্রথমে প্রশ্ন আপলোড করুন।','warning');return}
      if(dareShiftTimer){clearTimeout(dareShiftTimer);dareShiftTimer=null}
      dareQuestions=shuffleArray(pool).slice(0,Math.min(20,pool.length));
      if(first){const rest=dareQuestions.filter(x=>String(x.id)!==String(first.id));dareQuestions=[first].concat(rest).slice(0,20);}
      dareIndex=0;dareWindowStart=0;dareScore=0;dareDone=false;dareAnswers={};
      renderDareQuestion();switchTab('feature');
    }
    function renderDareQuestion(animate=false){
      const title=document.getElementById('featureTitle'),desc=document.getElementById('featureDescription'),host=document.getElementById('featureContent');
      title.textContent='ডু অর ডাই';
      if(dareIndex>=dareQuestions.length){
        dareDone=true;desc.textContent='২০টি প্রশ্ন সম্পন্ন · আপনার ফলাফল';
        const wrong=dareQuestions.length-dareScore,percent=dareQuestions.length?Math.round(dareScore/dareQuestions.length*100):0;
        host.innerHTML=`<div class="dare-result-grid">
          <section class="dare-photo-card dare-result-card" style="--dare-art:url('${dareCardArt[0]}')"><div class="dare-result-inner"><span class="dare-result-emoji">🏆</span><small>আপনার মোট স্কোর</small><strong>${toBn(dareScore)} / ${toBn(dareQuestions.length)}</strong><p>${toBn(percent)}% সঠিক উত্তর</p></div></section>
          <section class="dare-photo-card dare-result-card" style="--dare-art:url('${dareCardArt[1]}')"><div class="dare-result-inner"><span class="dare-result-emoji">✨</span><small>ফলাফলের সারাংশ</small><div class="dare-result-counts"><b class="dare-good">${toBn(dareScore)}<small>সঠিক</small></b><b class="dare-bad">${toBn(wrong)}<small>ভুল</small></b></div><button class="dare-restart" onclick="startDareGame()">আবার খেলুন</button></div></section>
        </div>${percent>=90?'<div class="dare-fireworks" aria-label="অভিনন্দন! ৯০ শতাংশ বা তার বেশি নম্বর"><span>🎆 🎇 🎉 🎆 🎇</span><b>অসাধারণ! অভিনন্দন!</b></div>':''}`;if(percent>=90){launchDareFireworksSound();launchDareFireworksCanvas()}return;
      }
      const cards=[dareWindowStart,dareWindowStart+1].filter(i=>i<dareQuestions.length);
      desc.textContent=`প্রশ্ন ${toBn(dareIndex+1)} / ${toBn(dareQuestions.length)} · উত্তর দিয়ে ডান থেকে বামে সোয়াইপ করুন`;
      host.innerHTML=`<div class="dare-stage ${animate?'dare-stage-shift':''}" id="dareSwipeStage">${cards.map((qi)=>{
        const q=dareQuestions[qi],answered=Object.prototype.hasOwnProperty.call(dareAnswers,qi),active=qi===dareIndex;
        const result=dareAnswers[qi],correct=result===q.answerIndex,art=dareCardArt[qi%dareCardArt.length];
        return `<article class="dare-photo-card ${active?'is-active':'is-waiting'} ${answered?(correct?'is-correct':'is-wrong'):''}" style="--dare-art:url('${art}')">
          <div class="dare-card-content">
            <div class="dare-card-top"><span>প্রশ্ন ${toBn(qi+1)}</span><span>${active?'● সক্রিয়':answered?'✓ সম্পন্ন':'পরেরটি'}</span>${mjsAdminQuestionActions(q)}${window.mjsReportButton(q)}</div>
            <div class="dare-question-bubble"><p>${escapeHtml(q.question||'')}</p></div>
            <div class="dare-options">${(q.options||[]).map((o,i)=>{
              const selected=answered&&result===i,answer=answered&&i===q.answerIndex;
              return `<button type="button" class="dare-option ${answer?'option-correct':selected&&!correct?'option-wrong':''}" ${(!active||answered)?'disabled':''} onclick="event.stopPropagation();answerDareQuestion(${i})"><span>${bnOptionLabels[i]||toBn(i+1)}</span>${escapeHtml(o)}${answer?' ✓':''}</button>`;
            }).join('')}</div>
            ${answered?`<div class="dare-feedback ${correct?'feedback-good':'feedback-bad'}">${correct?'সঠিক উত্তর!':'ভুল উত্তর!'}${correct?'':`<small>সঠিক উত্তর: ${escapeHtml(q.options?.[q.answerIndex]||'')}</small>`}</div>`:''}
            ${!active?'<div class="dare-lock-note">পরের প্রশ্ন · সোয়াইপের অপেক্ষায়</div>':''}
          </div>
        </article>`;
      }).join('')}</div><div class="dare-swipe-hint">☜ উত্তর দেওয়ার পর ডান থেকে বামে সোয়াইপ করুন ☜</div><div class="dare-progress"><div><span>অগ্রগতি</span><b>${toBn(Object.keys(dareAnswers).length)} / ${toBn(dareQuestions.length)}</b></div><div class="dare-progress-track"><i style="width:${Object.keys(dareAnswers).length/dareQuestions.length*100}%"></i></div></div>`;
      const stage=document.getElementById('dareSwipeStage');let sx=0,sy=0;
      stage.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;});
      stage.addEventListener('pointerup',e=>{const dx=e.clientX-sx,dy=e.clientY-sy;if(dx < -45 && Math.abs(dx)>Math.abs(dy)*1.2) advanceDareQuestion();});
    }
    function answerDareQuestion(i){
      if(dareDone||dareShiftTimer!==null)return;
      primeDareFireworkAudio();
      const q=dareQuestions[dareIndex];
      if(!q||Object.prototype.hasOwnProperty.call(dareAnswers,dareIndex))return;
      dareAnswers[dareIndex]=i;if(i===q.answerIndex)dareScore++;
      renderDareQuestion();
      if(dareIndex===dareQuestions.length-1){
        dareShiftTimer=setTimeout(()=>{dareShiftTimer=null;dareIndex=dareQuestions.length;renderDareQuestion(true)},2000);
      }
    }
    function advanceDareQuestion(){
      if(dareDone||dareShiftTimer!==null)return;
      if(!Object.prototype.hasOwnProperty.call(dareAnswers,dareIndex)){showToast('আগে এই প্রশ্নের উত্তর দিন, তারপর সোয়াইপ করুন।','warning');return}
      if(dareIndex>=dareQuestions.length-1)return;
      const stage=document.getElementById('dareSwipeStage');
      if(!stage){dareWindowStart++;dareIndex++;renderDareQuestion();return}
      const active=stage.querySelector('.dare-photo-card.is-active');
      const next=stage.querySelector('.dare-photo-card.is-waiting');
      if(!active||!next){dareWindowStart++;dareIndex++;renderDareQuestion();return}
      stage.classList.add('is-swiping');
      active.classList.add('is-exiting');
      next.classList.remove('is-waiting');
      next.classList.add('is-promoting');
      dareShiftTimer=setTimeout(()=>{
        dareShiftTimer=null;dareWindowStart++;dareIndex++;renderDareQuestion();
      },560);
    }
    function loadProfile(){const p=safeJson(MJS_PROFILE_KEY,{});document.getElementById('profileName').value=p.name||'';document.getElementById('profileBio').value=p.bio||'';document.getElementById('profileDisplayName').textContent=p.name||'আমার প্রোফাইল';document.getElementById('profileDisplayBio').textContent=p.bio||'নিজের পরিচয় ও প্রোফাইল ছবি';if(p.photo)document.getElementById('profileAvatarPreview').innerHTML=`<img src="${p.photo}" class="w-full h-full object-cover" alt="প্রোফাইল">`}
    function saveProfileInfo(){const p=safeJson(MJS_PROFILE_KEY,{});p.name=document.getElementById('profileName').value.trim();p.bio=document.getElementById('profileBio').value.trim();saveJson(MJS_PROFILE_KEY,p);loadProfile();showToast('প্রোফাইল সংরক্ষণ হয়েছে।','success')}
    // ===== Persistent navigation + in-progress exam recovery =====
    const MJS_UI_STATE_KEY='mjs_ui_state_v1';
    const MJS_EXAM_STATE_KEY='mjs_exam_state_v1';
    let mjsCurrentProfilePanel=null;
    function saveMjsUiState(){
      try{sessionStorage.setItem(MJS_UI_STATE_KEY,JSON.stringify({
        activeTab:appState.activeTab, selectedSubject:appState.selectedSubject,
        selectedTopic:appState.selectedTopic, practiceMode:appState.practiceMode,
        profilePanel:mjsCurrentProfilePanel, scrollY:window.scrollY
      }))}catch(e){}
    }
    function saveMjsExamState(){
      try{
        if(appState.exam?.active){
          const exam={...appState.exam,timerInterval:null};
          localStorage.setItem(MJS_EXAM_STATE_KEY,JSON.stringify(exam));
        }else localStorage.removeItem(MJS_EXAM_STATE_KEY);
      }catch(e){console.warn('Exam recovery save failed',e)}
    }
    function restoreMjsExamState(){
      try{
        const raw=localStorage.getItem(MJS_EXAM_STATE_KEY);if(!raw)return false;
        const saved=JSON.parse(raw);
        if(!saved?.active||!Array.isArray(saved.questions)||!saved.questions.length)return false;
        saved.timerInterval=null;
        if(saved.timeLimitSeconds>0&&saved.startTime){
          const elapsed=Math.floor((Date.now()-saved.startTime)/1000);
          saved.remainingSeconds=Math.max(0,Math.min(saved.timeLimitSeconds,(saved.remainingSeconds||saved.timeLimitSeconds)-Math.max(0,elapsed-(saved.timeLimitSeconds-(saved.remainingSeconds||saved.timeLimitSeconds)))));
        }
        appState.exam=saved;
        switchTab('exam');
        document.getElementById('examSetupCard').classList.add('hidden');
        document.getElementById('examResultDashboard').classList.add('hidden');
        document.getElementById('examActiveRoom').classList.remove('hidden');
        document.getElementById('examTotalCounter').textContent=toBn(saved.questions.length);
        document.getElementById('examAnsweredCounter').textContent=toBn(Object.keys(saved.userAnswers||{}).length);
        renderExamQuestions();
        if(saved.timeLimitSeconds>0&&saved.remainingSeconds<=0){submitExam();return true}
        setupExamTimer();saveMjsExamState();return true;
      }catch(e){console.warn('Could not restore exam',e);return false}
    }

    function switchTab(tabName,fromHistory=false){if(tabName!=='upload')closeProfilePanels(true);appState.activeTab=tabName;if(!fromHistory)mjsPushRoute();saveMjsUiState();const views=['home','subjects','exam','upload','job','feature','stopwatch','suggestions'];views.forEach(t=>{const v=document.getElementById('view-'+t);if(v)v.classList.toggle('hidden',t!==tabName)});document.querySelectorAll('.mjs-nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tabName));document.body.classList.toggle('mjs-home',tabName==='home');const header=document.querySelector('body>header');if(header)header.style.display=tabName==='home'?'block':'none';document.getElementById('dataStatusBar')?.classList.toggle('hidden',tabName!=='subjects');if(tabName==='subjects')renderSubjectsView();if(tabName==='exam'&&!appState.exam.active)populateExamSubjects();if(tabName==='upload'){loadProfile();renderQuestionManager();updateCloudButton();}if(tabName==='job')renderJobItems();if(tabName==='home'){renderCustomCards();renderHomeTotalQuestionCount();}if(tabName==='feature'&&document.getElementById('featureTitle')?.textContent==='স্টাডি প্ল্যানার')renderStudyPlanner();window.scrollTo({top:0,behavior:'smooth'})}

    window.addEventListener('DOMContentLoaded', async () => {
      await loadInitialData();
      await loadRejectedQuestions();
      updateStatusBar();
      renderSubjectsView();
      populateExamSubjects();
      // Do not rewrite the URL of a directly opened local HTML file.
      if(['http:','https:'].includes(location.protocol)){
        try{history.replaceState({mjsRoute:true,tab:'home',panel:null},'',location.pathname+location.search+'#home')}catch(e){}
      }
      switchTab('home',true);
      renderCustomCards();
      renderJobItems();

      // Restore the last visited section/sub-page after refresh.
      let savedUi=null;
      try{savedUi=JSON.parse(sessionStorage.getItem(MJS_UI_STATE_KEY)||'null')}catch(e){}
      if(savedUi){
        appState.selectedSubject=savedUi.selectedSubject||null;
        appState.selectedTopic=savedUi.selectedTopic||null;
        appState.practiceMode=savedUi.practiceMode||'quiz';
        if(appState.activeTab==='subjects'||savedUi.activeTab==='subjects')renderSubjectsView();
        const target=['home','subjects','exam','upload','job','feature','stopwatch'].includes(savedUi.activeTab)?savedUi.activeTab:'home';
        switchTab(target,true);
        if(target==='upload'&&savedUi.profilePanel)openProfilePanel(savedUi.profilePanel,true);
        if(target==='subjects')renderSubjectsView();
        if(Number.isFinite(savedUi.scrollY))setTimeout(()=>window.scrollTo(0,savedUi.scrollY),120);
      }
      // An unfinished exam takes priority and resumes with saved answers/time.
      restoreMjsExamState();
    });
  

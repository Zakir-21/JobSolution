    // Show clean topic name (hide __JOB_GROUP__ internal key)
    function mjsShowTopic(t) {
      var s = String(t || '');
      return s.indexOf('__JOB_GROUP__') === 0 ? mjsDecodeJobTopicMeta(s).topic : s;
    }

    // When a topic is open, exam is limited to that topic only
    function mjsStartScopedExam() {
      var subj = appState.selectedSubject;
      var topic = appState.selectedTopic;
      var scoped = !!(subj && topic);
      if (scoped) {
        document.querySelectorAll('input[name="examSubject"]').forEach(function (b) {
          b.checked = (b.value === subj);
        });
        document.querySelectorAll('.exam-topic-choice').forEach(function (b) {
          b.checked = (b.dataset.subject === subj && b.value === topic);
        });
        if (window.updateExamAvailablePool) window.updateExamAvailablePool();
      }
      var result = window.startCustomExam();
      // Safety net: keep only questions from the opened topic
      if (scoped && appState.exam && appState.exam.active && Array.isArray(appState.exam.questions)) {
        var before = appState.exam.questions.length;
        appState.exam.questions = appState.exam.questions.filter(function (q) {
          return q.subjectName === subj && q.topicName === topic;
        });
        if (appState.exam.questions.length !== before) {
          renderExamQuestions();
          var t = document.getElementById('examTotalCounter');
          if (t) t.textContent = toBn(appState.exam.questions.length);
        }
      }
      return result;
    }
  

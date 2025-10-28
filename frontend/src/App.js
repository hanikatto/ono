import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Loader.css";
import "./App.css";

// --- Translation dictionary ---
const TEXT = {
  en: {
    consentTitle: "Consent Form",
    consentQuestion: "Do you consent to participate in this study?",
    yes: "Yes",
    no: "No",
    signature: "Type your digital signature here:",
    continue: "Continue",
    demographicsTitle: "Demographics",
    ageQuestion: "1) What is your age in years?",
    sexQuestion: "2) What is your biological sex?",
    male: "Male",
    female: "Female",
    preferNot: "Prefer not to say",
    l1Question: "3) What is your first/native language?",
    jpStudy: "3b) About how long have you studied Japanese?",
    glassesQuestion: "4) Do you use glasses to correct your vision?",
    yesShort: "Yes",
    noShort: "No",
    continuePractice: "Continue to Practice",
    practice: "Practice",
    finishPractice: "Finish Practice",
    transitionText:
      "By clicking the button below, you will see 10 onomatopoeic/mimetic words like those in the practice task. What do you think each one means? Please write your answers/thoughts in the textbox.",
    beginMain: "Begin Main Task",
    word: "Word",
    submit: "Submit",
    next: "Next",
    thankYou: "Thank you for participating!",
    saved: "Your responses have been saved.",
  },
  ja: {
    consentTitle: "同意書",
    consentQuestion: "この研究への参加に同意しますか？",
    yes: "はい",
    no: "いいえ",
    signature: "署名を入力してください：",
    continue: "続ける",
    demographicsTitle: "基本情報",
    ageQuestion: "1）年齢（歳）を入力してください。",
    sexQuestion: "2）生物学的な性別を選んでください。",
    male: "男性",
    female: "女性",
    preferNot: "回答しない",
    l1Question: "3）母語は何ですか？",
    jpStudy: "3b）日本語の学習期間はどのくらいですか？",
    glassesQuestion: "4）視力を補正するために眼鏡を使用していますか？",
    yesShort: "はい",
    noShort: "いいえ",
    continuePractice: "練習に進む",
    practice: "練習",
    finishPractice: "練習終了",
    transitionText:
      "次のボタンを押すと、練習タスクのような擬音語・擬態語が10個表示されます。それぞれの意味を考えて、テキストボックスに入力してください。",
    beginMain: "本課題を開始",
    word: "単語",
    submit: "送信",
    next: "次へ",
    thankYou: "ご参加ありがとうございました！",
    saved: "回答が保存されました。",
  },
};

function App() {
  // --- State management ---
  const [language, setLanguage] = useState("en");
  const [stage, setStage] = useState("consent"); // "consent" → "demographics" → "practice" → "main" → "done"
  const [consent, setConsent] = useState("");
  const [signature, setSignature] = useState("");

  // Demographics
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("");
  const [l1, setL1] = useState("");
  const [jpStudy, setJpStudy] = useState("");
  const [glasses, setGlasses] = useState("");

  // Tasks
  const [practiceWords] = useState(["ゆらゆら", "へとへと", "ふわふわ"]);
  const [mainWords, setMainWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [practiceResponses, setPracticeResponses] = useState({});
  const [startTime, setStartTime] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- Load random words for main task ---
  useEffect(() => {
    if (stage === "main") {
      axios.get("https://ono-backend.onrender.com/api/words").then((res) => {
        setMainWords(res.data.words);
        setCurrentIndex(0);
      });
    }
  }, [stage]);

  const toggleLanguage = () =>
    setLanguage((prev) => (prev === "en" ? "ja" : "en"));

  const handleStartTimer = () => setStartTime(Date.now());

  const handleChange = (e) => {
    const word =
      stage === "practice" ? practiceWords[currentIndex] : mainWords[currentIndex];
    const elapsed = startTime ? Date.now() - startTime : null;

    const update = { response: e.target.value, reactionTime: elapsed };
    if (stage === "practice") {
      setPracticeResponses((prev) => ({ ...prev, [word]: update }));
    } else {
      setResponses((prev) => ({ ...prev, [word]: update }));
    }
  };

  const handleNext = () => {
    const words = stage === "practice" ? practiceWords : mainWords;
    if (currentIndex + 1 < words.length) {
      setCurrentIndex(currentIndex + 1);
      setStartTime(Date.now());
    } else {
      if (stage === "practice") setStage("transition");
      else submitData();
    }
  };

  const submitData = async () => {
    try {
      setLoading(true);
      const payload = {
        consent,
        signature,
        age,
        sex,
        l1,
        jpStudy,
        glasses,
        practiceResponses,
        responses,
      };

      console.log("📤 Sending data to Apps Script:", payload);
      const res = await axios.post("https://ono-backend.onrender.com/api/save", payload);
      console.log("📩 Response from Apps Script:", res.data);
      setLoading(false);
      setStage("done");
    } catch (err) {
      console.error(err);
      alert("Error saving responses.");
      setLoading(false);
    }
  };

  // --- Loading animation stage ---
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>{language === "en" ? "Saving responses..." : "保存中..."}</p>
      </div>
    );
  }

  // --- Main app render ---
  return (
    <div>
      {/* Persistent language toggle button */}
      <button
        onClick={toggleLanguage}
        className="lang-toggle"
        style={{
          position: "fixed",
          top: "10px",
          right: "10px",
          padding: "8px 12px",
          borderRadius: "5px",
          border: "none",
          backgroundColor: "#3498db",
          color: "white",
          cursor: "pointer",
        }}
      >
        {language === "en" ? "日本語" : "English"}
      </button>

      {/* Consent Stage */}
      {stage === "consent" && (
        <div style={{ textAlign: "center", marginTop: "40px" }}>
          <h2>{TEXT[language].consentTitle}</h2>
          <div className="consent-paragraph">
            <h3>Aloha! You are being asked to participate in a research study conducted by David Honeycutt from the Second Language Studies at the University of Hawai‘i. The results of this data collection will contribute to David Honeycutt's departmental qualifying paper.</h3>
            <h4><b>What am I being asked to do?</b></h4>
            <p>If you participate in this project, you will see 10 randomly-selected Japanese pseudo-onomatopoeia and asked to define each one.</p>
            <h4><b>Taking part in this study is your choice.</b></h4>
            <p>Your participation in this project is completely voluntary. You can choose to take part or you can choose not to take part in this study. You also can change your mind at any time. If you stop being in the study, there will be no penalty or loss to you. Whether you choose to take part in this study or not, your grades, class standing, etc. will not be affected.</p>
            <h4><b>Why is this study being done?</b></h4>
            <p>The purpose of my project is to see whether or not non-native Japanese speakers process pseudo-onomatopoeia in a similar way to native Japanese speakers.</p>
            <h4><b>What will happen if I decide to take part in this study?</b></h4>
            <p>If you decide to participate in this study, you will be asked to do the following: (1) provide basic demographic information; (2) define 3 real Japanese onomatopoeia in a practice round; and (3) define 10 pseudo-onomatopoeia.</p>
            <h4><b>What are the risks and benefits of taking part in this study?</b></h4>
            <p>There are no known risks of taking part in this study.</p>
            <p>There is no direct benefit for taking part in this study. The results of this project may help increase our understanding of second-language processing as it relates to Japanese.</p>
            <h4><b>Results of Research:</b></h4>
            <p>The data collected from this research will contribute to knowledge about second-language processing of Japanese by non-native speakers.</p>
            <h4><b>Privacy and Confidentiality:</b></h4>
            <p>Any information that is obtained in connection with this study and that can be identified with you will remain confidential and will be disclosed only with your permission or as required by law.  Confidentiality will be maintained by means of a password-protected laptop. Only my advisor and I will have access to data obtained in this study.</p>
            <p>Other agencies that have legal permission have the right to review research records. The University of Hawai‘i Human Studies Program has the right to review research records for this study. When I report the results of my research project, I will not use your name. I will not use any other personal identifying information that can identify you. I will use pseudonyms (fake names) and report my findings in a way that protects your privacy and confidentiality to the extent allowed by law. </p>
            <h4><b>Future Research Studies:</b></h4>
            <p>Even after removing identifiers, the data from this study will not be used or distributed for future research studies.</p>
            <h4><b>Compensation:</b></h4>
            <p>There is no compensation for agreeing to participate in this study.</p>
            <h4><b>Questions:</b></h4>
            <p>If you have any questions about this study, please call or email me at dhoney88@hawaii.edu or +1 (808) 829-1492. You may also contact my advisor, Dr. Nicole Ziegler, at nziegler@hawaii.edu.</p>
            <p>You may contact the UH Human Studies Program at 808.956.5007 or uhirb@hawaii.edu to discuss problems, concerns and questions, obtain information, or offer input with an informed individual who is unaffiliated with the specific research protocol. Please visit http://go.hawaii.edu/jRd for more information on your rights as a research participant. </p>
            <p>If you agree to participate in this project, please click "Yes" and digitally sign below. The results will be sent directly to David Honeycutt.</p>
            <p>Keep a copy of the informed consent for your records and reference.</p>
            <i>I give permission to join the research project entitled, Japanese Onomatopoeia Intuition.</i>
            <h3>アロハ！あなたは、ハワイ大学第二言語研究学科のデイビッド・ハニーカットによって実施される研究への参加をお願いされています。このデータ収集の結果は、ハニーカット氏の学科内資格論文に活用されます。</h3>
            <h4><b>依頼内容について</b></h4>
            <p>この研究に参加される場合、10個の日本語の疑似オノマトペ（擬音語・擬態語）がランダムに提示され、それぞれの意味を考えて答えていただきます。</p>
            <h4><b>参加は任意です</b></h4>
            <p>この研究への参加は完全に自由意志によるものです。参加するかしないかはご自身で決めていただけます。また、途中でやめることも可能です。途中でやめた場合も、何ら不利益を被ることはありません。参加・不参加のいずれの場合も、成績や立場などに影響はありません。</p>
            <h4><b>この研究の目的</b></h4>
            <p>本研究の目的は、日本語を母語としない学習者が、日本語母語話者と同様の方法で疑似オノマトペを処理するかどうかを調べることです。</p>
            <h4><b>参加した場合の流れ</b></h4>
            <p>参加を希望される場合、次の手順を行っていただきます。（1）基本的な個人情報の回答、（2）練習として3つの実在する日本語オノマトペの意味を答える、（3）10個の疑似オノマトペの意味を答える、の3段階です。</p>
            <h4><b>リスクおよび利益</b></h4>
            <p>この研究に参加することによる既知のリスクはありません。</p>
            <p>研究に参加することで直接的な利益はありませんが、この研究の結果は、日本語における第二言語処理の理解を深める助けとなる可能性があります。</p>
            <h4><b>研究結果について</b></h4>
            <p>本研究で得られたデータは、日本語を母語としない話者による第二言語処理に関する知見を深めることに貢献します。</p>
            <h4><b>プライバシーと機密保持</b></h4>
            <p>本研究で収集され、個人を特定できる情報はすべて厳重に管理され、法律で求められる場合またはご本人の許可がある場合を除き、第三者に開示されることはありません。データはパスワード保護されたノートパソコンで安全に保存され、アクセスできるのは指導教員と研究者本人のみです。</p>
            <p>法的権限を有する機関や、ハワイ大学の人間研究倫理委員会（Human Studies Program）は、研究記録を閲覧する権利を持ちます。研究成果を報告する際には、名前や個人を特定できる情報は一切使用しません。仮名を使用し、法律で許される範囲でプライバシーと機密性を保護した形で結果を報告します。</p>
            <h4><b>将来の研究利用について</b></h4>
            <p>個人を特定できる情報を削除した後であっても、この研究で得られたデータは将来の他の研究に使用・共有されることはありません。</p>
            <h4><b>謝礼について</b></h4>
            <p>本研究に参加しても謝礼はありません。</p>
            <h4><b>お問い合わせ</b></h4>
            <p>本研究に関してご質問がある場合は、デイビッド・ハニカット（メール: dhoney88@hawaii.edu、電話: +1 (808) 829-1492）までご連絡ください。また、指導教員のニコル・ジグラー博士（メール: nziegler@hawaii.edu）に連絡することもできます。</p>
            <p>ハワイ大学のHuman Studies Program（電話: 808.956.5007、メール: uhirb@hawaii.edu）でも、研究に関する懸念や質問、意見などを独立した立場の担当者に相談することができます。研究参加者としての権利についての詳細はhttp://go.hawaii.edu/jRdをご覧ください。</p>
            <p>本研究への参加に同意される場合は、「はい」をクリックし、署名欄にお名前を入力してください。回答結果はデイビッド・ハニカットに直接送信されます。</p>
            <p>この同意書のコピーを保存し、記録としてお持ちください。</p>
            <i>私は「日本語オノマトペ直感」に関する研究に参加することに同意します。</i>
          </div>
          <p>{TEXT[language].consentQuestion}</p>
          <label>
            <input
              type="radio"
              name="consent"
              value="Y"
              onChange={(e) => setConsent(e.target.value)}
            />{" "}
            {TEXT[language].yes}
          </label>
          <label style={{ marginLeft: "20px" }}>
            <input
              type="radio"
              name="consent"
              value="N"
              onChange={(e) => setConsent(e.target.value)}
            />{" "}
            {TEXT[language].no}
          </label>
          <p>{TEXT[language].signature}</p>
          <input
            type="text"
            value={signature}
            onChange={(e) => setSignature(e.target.value)}
            placeholder={
              language === "en" ? "Your name" : "名前"
            }
          />
          <br />
          <button
            onClick={() => consent === "Y" && setStage("demographics")}
            disabled={consent !== "Y" || signature === ""}
            style={{ marginTop: "20px" }}
          >
            {TEXT[language].continue}
          </button>
        </div>
      )}

      {/* Demographics */}
      {stage === "demographics" && (
        <div style={{ textAlign: "center", marginTop: "40px" }}>
          <h2>{TEXT[language].demographicsTitle}</h2>

          <p>{TEXT[language].ageQuestion}</p>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            min="1"
            max="120"
          />

          <p>{TEXT[language].sexQuestion}</p>
          <label>
            <input
              type="radio"
              name="sex"
              value="Male"
              onChange={(e) => setSex(e.target.value)}
            />{" "}
            {TEXT[language].male}
          </label>
          <label style={{ marginLeft: "20px" }}>
            <input
              type="radio"
              name="sex"
              value="Female"
              onChange={(e) => setSex(e.target.value)}
            />{" "}
            {TEXT[language].female}
          </label>
          <label style={{ marginLeft: "20px" }}>
            <input
              type="radio"
              name="sex"
              value="Prefer not to say"
              onChange={(e) => setSex(e.target.value)}
            />{" "}
            {TEXT[language].preferNot}
          </label>

          <p>{TEXT[language].l1Question}</p>
          <select value={l1} onChange={(e) => setL1(e.target.value)}>
            <option value="">{language === "en" ? "Select" : "選択してください"}</option>
            <option value="Japanese">日本語</option>
            <option value="Korean">한국어</option>
            <option value="Chinese">中文</option>
            <option value="English">English</option>
            <option value="Other">
              {language === "en" ? "Other" : "その他"}
            </option>
          </select>

          {l1 && l1 !== "Japanese" && (
            <>
              <p>{TEXT[language].jpStudy}</p>
              <input
                type="text"
                value={jpStudy}
                onChange={(e) => setJpStudy(e.target.value)}
                placeholder={
                  language === "en" ? "Example: 2 years" : "例：2年"
                }
              />
            </>
          )}

          <p>{TEXT[language].glassesQuestion}</p>
          <label>
            <input
              type="radio"
              name="glasses"
              value="Yes"
              onChange={(e) => setGlasses(e.target.value)}
            />{" "}
            {TEXT[language].yesShort}
          </label>
          <label style={{ marginLeft: "20px" }}>
            <input
              type="radio"
              name="glasses"
              value="No"
              onChange={(e) => setGlasses(e.target.value)}
            />{" "}
            {TEXT[language].noShort}
          </label>

          <br />
          <button
            style={{ marginTop: "20px" }}
            disabled={!age || !sex || !l1 || !glasses}
            onClick={() => {
              setStage("practice");
              setStartTime(Date.now());
            }}
          >
            {TEXT[language].continuePractice}
          </button>
        </div>
      )}

      {/* Practice Stage */}
      {stage === "practice" && (
        <div style={{ textAlign: "center", marginTop: "50px" }}>
          <h2>
            {TEXT[language].practice} {currentIndex + 1} / {practiceWords.length}
          </h2>
          <h3>{practiceWords[currentIndex]}</h3>
          <textarea
            rows="4"
            cols="50"
            placeholder={
              language === "en"
                ? "Type your response here..."
                : "ここに回答を入力してください..."
            }
            value={practiceResponses[practiceWords[currentIndex]]?.response || ""}
            onFocus={handleStartTimer}
            onChange={handleChange}
          />
          <br />
          <button onClick={handleNext} style={{ marginTop: "10px" }}>
            {currentIndex + 1 === practiceWords.length
              ? TEXT[language].finishPractice
              : TEXT[language].next}
          </button>
        </div>
      )}

      {/* Transition */}
      {stage === "transition" && (
        <div style={{ textAlign: "center", marginTop: "40px" }}>
          <p>{TEXT[language].transitionText}</p>
          <button
            onClick={() => {
              setStage("main");
              setStartTime(Date.now());
            }}
          >
            {TEXT[language].beginMain}
          </button>
        </div>
      )}

      {/* Main Task */}
      {stage === "main" && (
        <div style={{ textAlign: "center", marginTop: "50px" }}>
          <h2>
            {TEXT[language].word} {currentIndex + 1} / {mainWords.length}
          </h2>
          <h3>{mainWords[currentIndex]}</h3>
          <textarea
            rows="4"
            cols="50"
            placeholder={
              language === "en"
                ? "Type your response here..."
                : "ここに回答を入力してください..."
            }
            value={responses[mainWords[currentIndex]]?.response || ""}
            onFocus={handleStartTimer}
            onChange={handleChange}
          />
          <br />
          <button onClick={handleNext} style={{ marginTop: "10px" }}>
            {currentIndex + 1 === mainWords.length
              ? TEXT[language].submit
              : TEXT[language].next}
          </button>
        </div>
      )}

      {/* Done Screen */}
      {stage === "done" && (
        <div style={{ textAlign: "center", marginTop: "50px" }}>
          <h2>{TEXT[language].thankYou}</h2>
          <p>{TEXT[language].saved}</p>
        </div>
      )}
    </div>
  );
}

export default App;
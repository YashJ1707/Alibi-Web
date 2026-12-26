// Reviewed list: Latin spelling -> the Devanagari that is sent to the voice. Hindi and Marathi words
// only come out right this way; anything not listed is read as English.

const list = (text: string): ReadonlyMap<string, string> =>
  new Map(text.trim().split(/\s+/).map((pair) => pair.split('=') as [string, string]));

/**
 * Names, things and exclamations that turn up inside English sentences. Converted wherever they are,
 * and they say nothing about the language of the words around them.
 */
export const LOANWORDS = list(`
  kusum=कुसुम meera=मीरा anand=आनंद rohit=रोहित bhaskar=भास्कर deshmukh=देशमुख kulkarni=कुलकर्णी
  joshi=जोशी sunita=सुनीता pallavi=पल्लवी nikhil=निखिल siddharth=सिद्धार्थ pawar=पवार
  pune=पुणे kothrud=कोथरूड hadapsar=हडपसर tilak=टिळक satara=सातारा bhor=भोर kolhapuri=कोल्हापुरी

  wada=वाडा haldi=हल्दी mandap=मंडप samai=समई saheb=साहेब sahib=साहिब baba=बाबा aai=आई
  maushi=मावशी tai=ताई bai=बाई bhabhi=भाभी bhai=भाई kaka=काका dada=दादा beta=बेटा yaar=यार
  arre=अरे arey=अरे haan=हाँ accha=अच्छा achha=अच्छा ji=जी devacha=देवाचा shapath=शपथ devaa=देवा
  kasam=कसम shrikhand=श्रीखंड puran=पुरण poli=पोळी masale=मसाले bhaat=भात misal=मिसळ sheera=शिरा
  dal=दाल chai=चाय chappals=चप्पल puja=पूजा lakh=लाख crore=करोड़
`);

/** Words of a Hindi or Marathi sentence. None of them is also an English word. */
export const WORDS = list(`
  nahi=नहीं nahin=नहीं nako=नको naka=नका kahi=काही kaahi=काही mahit=माहीत mahiti=माहिती aahe=आहे
  ahe=आहे ahes=आहेस aahes=आहेस naav=नाव mazi=माझी majhi=माझी maza=माझा tuza=तुझा tuzi=तुझी
  tuzya=तुझ्या tujhyasathi=तुझ्यासाठी tyanchyashi=त्यांच्याशी kaalji=काळजी ghet=घेत ghe=घे
  ghenar=घेणार ghabrau=घाबरू ghabarav=घाबरव kunala=कुणाला sangu=सांगू sangen=सांगेन sangitla=सांगितलं
  sagla=सगळं saglya=सगळ्या khara=खरं bolen=बोलेन ubhi=उभी rahen=राहीन pathishi=पाठीशी pasun=पासून
  dyayla=द्यायला badlat=बदलत hote=होते hoti=होती hotis=होतीस teech=तीच kart=करत zopli=झोपली
  pahilay=पाहिलंय aikaa=ऐका aikun=ऐकून ekda=एकदा saheban=साहेबांना kay=काय re=रे

  kya=क्या kyun=क्यों kahan=कहाँ kaise=कैसे kab=कब kaun=कौन kuch=कुछ koi=कोई aur=और abhi=अभी
  baad=बाद baar=बार raat=रात subah=सुबह baje=बजे wali=वाली wala=वाला mein=में hai=है hain=हैं
  hoon=हूँ tha=था thi=थी raha=रहा rahi=रही rahe=रहे gaya=गया gayi=गयी kiya=किया liye=लिए lijiye=लीजिए
  dekh=देख dekhiye=देखिए karo=करो karta=करता karti=करती bolunga=बोलूंगा bataya=बताया suno=सुनो
  woh=वो yeh=यह mera=मेरा meri=मेरी tera=तेरा tum=तुम aap=आप aapko=आपको isko=इसको usi=उसी
  baaki=बाकी sach=सच jhagda=झगड़ा thoda=थोड़ा seedha=सीधा sirf=सिर्फ़ cheez=चीज़ chhupa=छुपा
  pareshan=परेशान bechari=बेचारी laati=लाती jaate=जाते bhool=भूल bilkul=बिल्कुल matlab=मतलब
  samjhe=समझे theek=ठीक bas=बस bhi=भी itna=इतना kahin=कहीं hua=हुआ chala=चला waqt=वक़्त
  achhe=अच्छे gosht=गोष्ट ani=आणि
`);

/** Also English words (or letters, or notes): converted only when they touch a word from WORDS. */
export const NEIGHBOUR_WORDS = list(`
  main=मैं mai=मैं mi=मी me=मी to=तो par=पर pan=पण tar=तर mat=मत na=ना ha=हा haa=हाँ ho=हो la=ला
  ye=ये ya=या ki=की ka=का ke=के ko=को se=से jo=जो ek=एक tu=तू band=बंद use=उसे lo=लो kar=कर
  mala=मला ch=च ev=एव hi=ही mere=मेरे te=ते ala=आला tak=तक
`);

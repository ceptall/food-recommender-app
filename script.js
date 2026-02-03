const questionArea = document.getElementById('question-area');
const recommendButton = document.getElementById('recommend-button');
const resultArea = document.getElementById('result-area');
const locationStatusMessage = document.getElementById('location-status-message');

let userCurrentLocation = null; // Stores {latitude, longitude}

const questions = [
    {
        question: "연령대가 어떻게 되시나요?", // New question for age group
        options: ["10대", "20대", "30대", "40대", "50대 이상"],
        key: "age_group"
    },
    {
        question: "지금 어떤 식사를 찾고 계신가요?", // New question for time of day
        options: ["든든한 아침", "활기찬 점심", "여유로운 저녁", "밤참/야식", "시간은 중요하지 않아요!"],
        key: "meal_time"
    },
    {
        question: "오늘 어떤 미식의 모험을 떠나볼까요?",
        options: ["한국의 맛", "중국의 향", "일본의 섬세함", "서양의 풍미", "아시아의 조화", "간단한 즐거움", "결정은 어려워요!"],
        key: "category_display" // Use a temporary key for display, map to 'category' later
    },
    {
        question: "혀끝을 자극할 매콤함이 필요하신가요?",
        options: ["네, 강렬하게!", "아니요, 순하게."],
        key: "spicy_display" // Use a temporary key for display, map to 'spicy' later
    },
    {
        question: "속을 편안하게 감싸줄 따뜻한 국물을 원하시나요?",
        options: ["네, 좋아요!", "아니요, 괜찮아요."],
        key: "soup_display" // Use a temporary key for display, map to 'soup' later
    }
];

const foodData = {
    "한식": {
        "네": { // spicy
            "네": [
                { name: "김치찌개", description: "한국의 대표적인 찌개 요리로, 돼지고기와 김치를 넣어 얼큰하게 끓여냅니다. 밥과 함께 먹으면 더욱 맛있습니다.", rating: 4.5, reviews: ["얼큰하고 맛있어요!", "김치찌개는 역시 여기!", "밥도둑이 따로 없네요."], imageUrl: "images/kimchijjigae.png", ageSuitability: ["20대", "30대", "40대"], mealTimeSuitability: ["점심", "저녁"] },
                { name: "부대찌개", description: "햄, 소시지, 라면 등 다양한 재료를 넣어 끓인 찌개입니다. 여러가지 사리를 추가해서 먹는 재미가 있습니다.", rating: 4.6, reviews: ["햄이 많아서 좋아요.", "라면사리는 필수!", "술안주로 최고!"], imageUrl: "images/budaejjigae.png", ageSuitability: ["10대", "20대", "30대"], mealTimeSuitability: ["점심", "저녁", "밤참/야식"] },
            ], // soup
            "아니요": [
                { name: "제육볶음", description: "돼지고기를 고추장 양념에 볶아낸 요리입니다. 쌈채소와 함께 먹으면 더욱 맛있습니다.", rating: 4.7, reviews: ["매콤달콤해서 맛있어요.", "쌈 싸먹으면 꿀맛!", "고기가 부드러워요."], imageUrl: "images/jeyukbokkeum.png", ageSuitability: ["20대", "30대", "40대"], mealTimeSuitability: ["점심", "저녁"] },
                { name: "닭갈비", description: "닭고기와 채소를 매콤한 양념에 볶아 먹는 요리입니다. 마지막에 밥을 볶아 먹는 것이 별미입니다.", rating: 4.8, reviews: ["치즈 추가는 필수!", "볶음밥이 진리!", "양도 푸짐하고 맛있어요."], imageUrl: "images/dakgalbi.png", ageSuitability: ["10대", "20대", "30대"], mealTimeSuitability: ["점심", "저녁"] },
            ]
        },
        "아니요": {
            "네": [
                { name: "설렁탕", description: "소의 뼈와 고기를 오랜 시간 고아 만든 뽀얀 국물의 탕입니다. 밥을 말아 깍두기와 함께 먹습니다.", rating: 4.4, reviews: ["국물이 진하고 맛있어요.", "아침식사로 든든해요.", "깍두기랑 잘 어울려요."], imageUrl: "images/seolleongtang.png", ageSuitability: ["30대", "40대", "50대 이상"], mealTimeSuitability: ["아침", "점심", "저녁"] },
                { name: "갈비탕", description: "소갈비를 넣어 끓인 맑은 국물의 탕입니다. 남녀노소 누구나 좋아하는 맛입니다.", rating: 4.5, reviews: ["고기가 부드럽고 맛있어요.", "국물이 시원해요.", "몸보신 하는 느낌!"], imageUrl: "images/galbitang.png", ageSuitability: ["30대", "40대", "50대 이상"], mealTimeSuitability: ["점심", "저녁"] },
            ],
            "아니요": [
                { name: "비빔밥", description: "밥 위에 여러가지 나물과 고기, 계란 등을 올려 비벼먹는 음식입니다. 건강하고 맛있는 한 끼 식사입니다.", rating: 4.3, reviews: ["재료가 신선해서 좋아요.", "건강해지는 맛!", "외국인 친구들이 좋아해요."], imageUrl: "images/bibimbap.png", ageSuitability: ["20대", "30대", "40대", "50대 이상"], mealTimeSuitability: ["점심"] },
                { name: "불고기", description: "소고기를 얇게 썰어 양념에 재운 뒤 구워먹는 요리입니다. 달콤한 맛으로 아이들도 좋아합니다.", rating: 4.6, reviews: ["달달해서 맛있어요.", "고기가 부드러워요.", "밥이랑 같이 먹으면 최고!"], imageUrl: "images/bulgogi.png", ageSuitability: ["10대", "20대", "30대", "40대", "50대 이상"], mealTimeSuitability: ["점심", "저녁"] },
            ]
        }
    },
    "중식": {
        "네": {
            "네": [
                { name: "마라탕", description: "다양한 재료를 넣고 매콤한 마라 소스에 끓여 먹는 중국식 탕 요리입니다. 원하는 재료를 직접 고를 수 있습니다.", rating: 4.7, reviews: ["스트레스 풀리는 맛!", "땅콩소스랑 잘 어울려요.", "중독성 있어요."], imageUrl: "images/malatang.png", ageSuitability: ["10대", "20대"], mealTimeSuitability: ["점심", "저녁", "밤참/야식"] },
                { name: "짬뽕", description: "다양한 해산물과 채소를 넣고 끓인 매콤한 국물의 면 요리입니다.", rating: 4.5, reviews: ["국물이 얼큰하고 시원해요.", "해물이 많아서 좋아요.", "면발이 쫄깃해요."], imageUrl: "images/jjamppong.png", ageSuitability: ["20대", "30대", "40대"], mealTimeSuitability: ["점심", "저녁"] }
            ],
            "아니요": [
                { name: "마파두부", description: "두부와 다진 고기를 매콤한 두반장 소스에 볶아낸 요리입니다. 밥 위에 올려 덮밥으로 먹습니다.", rating: 4.4, reviews: ["밥 비벼먹으면 맛있어요.", "매콤해서 입맛 돋아요.", "두부가 부드러워요."], imageUrl: "images/mapatofu.png", ageSuitability: ["20대", "30대"], mealTimeSuitability: ["점심", "저녁"] },
            ]
        },
        "아니요": {
            "네": [
                { name: "울면", description: "해산물과 채소를 넣고 끓인 걸쭉한 국물의 면 요리입니다. 부드러운 맛이 특징입니다.", rating: 4.2, reviews: ["속이 편안해지는 맛.", "겨울에 먹으면 더 맛있어요.", "아이들도 좋아해요."], imageUrl: "images/ulmyeon.png", ageSuitability: ["30대", "40대", "50대 이상"], mealTimeSuitability: ["점심", "저녁"] },
            ],
            "아니요": [
                { name: "짜장면", description: "돼지고기와 채소를 춘장에 볶아 만든 소스를 면에 비벼 먹는 한국식 중화요리입니다.", rating: 4.5, reviews: ["언제 먹어도 맛있어요.", "고춧가루 뿌려먹으면 더 맛있어요.", "한국인의 소울푸드!"], imageUrl: "images/jajangmyeon.png", ageSuitability: ["10대", "20대", "30대", "40대", "50대 이상"], mealTimeSuitability: ["점심", "저녁", "밤참/야식"] },
                { name: "탕수육", description: "돼지고기를 튀겨 새콤달콤한 소스를 부어 먹는 요리입니다. 부먹, 찍먹 논쟁이 있습니다.", rating: 4.6, reviews: ["바삭하고 맛있어요.", "소스가 새콤달콤해서 좋아요.", "찍먹파입니다!"], imageUrl: "images/tangsuyuk.png", ageSuitability: ["10대", "20대", "30대", "40대"], mealTimeSuitability: ["점심", "저녁", "밤참/야식"] }
            ]
        }
    },
    "일식": {
        "네": {
            "네": [
                { name: "탄탄멘", description: "고추기름과 깨 소스를 넣어 만든 매콤하고 고소한 맛의 일본식 라면입니다.", rating: 4.6, reviews: ["매콤하고 고소해서 맛있어요.", "땅콩 맛이 진해요.", "차슈 추가해서 드세요!"], imageUrl: "images/tantanmen.png", ageSuitability: ["20대", "30대"], mealTimeSuitability: ["점심", "저녁"] },
            ],
            "아니요": [
                { name: "매운돈코츠라멘", description: "돼지뼈를 우려낸 뽀얀 국물에 매운 양념을 더한 라면입니다.", rating: 4.5, reviews: ["매콤한데 국물은 진해요.", "차슈랑 잘 어울려요.", "아지타마고는 필수!"], imageUrl: "images/spicytonkotsuramen.png", ageSuitability: ["20대", "30대"], mealTimeSuitability: ["점심", "저녁"] }
            ]
        },
        "아니요": {
            "네": [
                { name: "우동", description: "굵은 밀가루 면을 따뜻한 국물과 함께 먹는 일본의 대표적인 면 요리입니다.", rating: 4.3, reviews: ["국물이 깔끔해요.", "면발이 쫄깃해요.", "튀김이랑 같이 먹으면 더 맛있어요."], imageUrl: "images/udon.png", ageSuitability: ["20대", "30대", "40대", "50대 이상"], mealTimeSuitability: ["점심", "저녁"] },
                { name: "라멘", description: "돼지뼈나 닭뼈를 우려낸 국물에 면과 다양한 고명을 얹어 먹는 일본의 면 요리입니다.", rating: 4.5, reviews: ["국물이 진하고 맛있어요.", "차슈가 부드러워요.", "일본 현지에서 먹는 맛!"], imageUrl: "images/ramen.png", ageSuitability: ["10대", "20대", "30대", "40대"], mealTimeSuitability: ["점심", "저녁"] },
            ],
            "아니요": [
                { name: "초밥", description: "식초로 간을 한 밥 위에 신선한 생선이나 해산물을 얹어 먹는 일본의 대표적인 요리입니다.", rating: 4.7, reviews: ["생선이 신선해서 맛있어요.", "입에서 살살 녹아요.", "깔끔하고 맛있어요."], imageUrl: "images/sushi.png", ageSuitability: ["20대", "30대", "40대", "50대 이상"], mealTimeSuitability: ["점심", "저녁"] },
                { name: "돈까스", description: "돼지고기를 튀김옷을 입혀 튀겨낸 요리입니다. 바삭한 식감이 특징입니다.", rating: 4.6, reviews: ["바삭하고 고기가 두툼해요.", "소스랑 잘 어울려요.", "샐러드랑 같이 먹으면 상큼해요."], imageUrl: "images/donkatsu.png", ageSuitability: ["10대", "20대", "30대", "40대"], mealTimeSuitability: ["점심", "저녁"] },
            ]
        }
    },
    "양식": {
        "네": {
            "네": [
                { name: "아라비아따 파스타", description: "토마토 소스에 마늘과 고추를 넣어 만든 매콤한 파스타입니다.", rating: 4.5, reviews: ["매콤해서 맛있어요.", "느끼하지 않아서 좋아요.", "해산물이랑 잘 어울려요."], imageUrl: "images/arrabbiata.png", ageSuitability: ["20대", "30대"], mealTimeSuitability: ["점심", "저녁"] }
            ],
            "아니요": [
                { name: "페퍼로니 피자", description: "토마토 소스와 치즈 위에 페퍼로니를 듬뿍 올린 피자입니다. 짭짤하고 고소한 맛이 특징입니다.", rating: 4.4, reviews: ["짭짤해서 맥주랑 잘 어울려요.", "치즈가 많아서 좋아요.", "클래식은 영원하다!"], imageUrl: "images/pepperonipizza.png", ageSuitability: ["10대", "20대", "30대"], mealTimeSuitability: ["점심", "저녁", "밤참/야식"] }
            ]
        },
        "아니요": {
            "네": [
                { name: "크림 파스타", description: "생크림이나 우유를 넣어 만든 부드럽고 고소한 맛의 파스타입니다.", rating: 4.3, reviews: ["고소하고 부드러워요.", "베이컨이랑 잘 어울려요.", "꾸덕한 크림이 좋아요."], imageUrl: "images/creampasta.png", ageSuitability: ["20대", "30대", "40대"], mealTimeSuitability: ["점심", "저녁"] },
            ],
            "아니요": [
                { name: "피자", description: "밀가루 반죽 위에 토마토 소스, 치즈, 다양한 토핑을 올려 구운 이탈리아 요리입니다.", rating: 4.5, reviews: ["토핑이 많아서 좋아요.", "도우가 쫄깃해요.", "남녀노소 누구나 좋아하는 맛!"], imageUrl: "images/pizza.png", ageSuitability: ["10대", "20대", "30대", "40대"], mealTimeSuitability: ["점심", "저녁", "밤참/야식"] },
                { name: "스테이크", description: "두툼하게 썬 소고기를 구워낸 요리입니다. 굽기 정도를 선택할 수 있습니다.", rating: 4.8, reviews: ["고기가 부드럽고 육즙이 풍부해요.", "굽기 정도가 완벽해요.", "특별한 날 먹기 좋아요."], imageUrl: "images/steak.png", ageSuitability: ["20대", "30대", "40대", "50대 이상"], mealTimeSuitability: ["저녁"] }
            ]
        }
    },
    "아시아퓨전": {
        "네": {
            "네": [
                { name: "팟타이", description: "태국의 대표적인 볶음 쌀국수 요리로, 새콤달콤한 맛이 특징입니다.", rating: 4.6, reviews: ["새콤달콤 맛있어요!", "면발이 쫄깃해요.", "땅콩가루랑 잘 어울려요."], imageUrl: "images/phatthai.png", ageSuitability: ["20대", "30대"], mealTimeSuitability: ["점심", "저녁"] }
            ],
            "아니요": [
                { name: "나시고랭", description: "인도네시아식 볶음밥으로, 특유의 향신료와 간장으로 맛을 냅니다.", rating: 4.4, reviews: ["이국적인 맛이 좋아요.", "반숙 계란은 필수!", "양이 푸짐해요."], imageUrl: "images/nasigoreng.png", ageSuitability: ["20대", "30대"], mealTimeSuitability: ["점심", "저녁"] }
            ]
        },
        "아니요": {
            "네": [
                { name: "쌀국수", description: "베트남의 대표적인 면 요리로, 맑은 육수에 쌀국수 면과 고기를 넣어 만듭니다.", rating: 4.5, reviews: ["국물이 시원해요.", "해장으로 최고!", "숙주 많이 주세요!"], imageUrl: "images/pho.png", ageSuitability: ["20대", "30대", "40대", "50대 이상"], mealTimeSuitability: ["점심", "저녁"] }
            ],
            "아니요": [
                { name: "월남쌈", description: "라이스페이퍼에 신선한 채소와 고기를 싸서 소스에 찍어 먹는 베트남 요리입니다.", rating: 4.7, reviews: ["신선하고 맛있어요.", "다이어트 식으로 좋아요.", "땅콩소스가 예술!"] , imageUrl: "images/vietnamesespringrolls.png", ageSuitability: ["20대", "30대", "40대"], mealTimeSuitability: ["점심", "저녁"] }
            ]
        }
    },
    "분식": {
        "네": {
            "네": [
                { name: "떡볶이", description: "매콤달콤한 고추장 양념에 떡과 어묵 등을 넣어 만든 한국의 대표적인 길거리 음식입니다.", rating: 4.8, reviews: ["언제 먹어도 맛있어요!", "매운데 계속 당겨요.", "치즈 추가는 국룰!"], imageUrl: "images/tteokbokki.png", ageSuitability: ["10대", "20대", "30대"], mealTimeSuitability: ["점심", "저녁", "밤참/야식"] }
            ],
            "아니요": [
                { name: "순대볶음", description: "순대와 채소를 매콤한 양념에 볶아낸 요리입니다. 술안주로도 좋습니다.", rating: 4.5, reviews: ["술안주로 최고예요.", "깻잎 향이 좋아요.", "볶음밥은 필수!"], imageUrl: "images/sundaebokkeum.png", ageSuitability: ["20대", "30대"], mealTimeSuitability: ["저녁", "밤참/야식"] }
            ]
        },
        "아니요": {
            "네": [
                { name: "어묵탕", description: "다양한 종류의 어묵을 맑은 국물에 끓여낸 요리입니다. 추운 날씨에 더욱 생각납니다.", rating: 4.3, reviews: ["국물이 시원해요.", "길거리 어묵이 최고!", "술 마신 다음 날 생각나요."], imageUrl: "images/eomuktang.png", ageSuitability: ["10대", "20대", "30대", "40대", "50대 이상"], mealTimeSuitability: ["점심", "저녁", "밤참/야식"] }
            ],
            "아니요": [
                { name: "김밥", description: "밥과 다양한 재료를 김으로 말아 만든 한국의 대표적인 음식입니다. 소풍이나 나들이에 좋습니다.", rating: 4.7, reviews: ["간단하게 먹기 좋아요.", "재료가 신선해요.", "꼬마김밥 최고!"], imageUrl: "images/gimbap.png", ageSuitability: ["10대", "20대", "30대", "40대", "50대 이상"], mealTimeSuitability: ["아침", "점심", "밤참/야식"] }
            ]
        }
    }
};

let currentQuestionIndex = 0;
const answers = {};

function displayQuestion() {
    if (currentQuestionIndex < questions.length) {
        const currentQuestion = questions[currentQuestionIndex];
        questionArea.innerHTML = `
            <div class="question">
                <p>${currentQuestion.question}</p>
                <div class="options">
                    ${currentQuestion.options.map(option => `<button class="btn btn-outline-secondary">${option}</button>`).join('')}
                </div>
            </div>
        `;
        const optionButtons = questionArea.querySelectorAll('.options button');
        optionButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Map display options to internal keys
                if (currentQuestion.key === "age_group") { // Age question mapping
                    answers.age_group = button.innerText;
                } else if (currentQuestion.key === "meal_time") { // Meal time question mapping
                    answers.meal_time = button.innerText;
                }
                else if (currentQuestion.key === "category_display") {
                    switch (button.innerText) {
                        case "한국의 맛": answers.category = "한식"; break;
                        case "중국의 향": answers.category = "중식"; break;
                        case "일본의 섬세함": answers.category = "일식"; break;
                        case "서양의 풍미": answers.category = "양식"; break;
                        case "아시아의 조화": answers.category = "아시아퓨전"; break;
                        case "간단한 즐거움": answers.category = "분식"; break;
                        case "결정은 어려워요!": answers.category = "아무거나"; break;
                        default: answers.category = "아무거나";
                    }
                } else if (currentQuestion.key === "spicy_display") {
                    answers.spicy = (button.innerText === "네, 강렬하게!") ? "네" : "아니요";
                } else if (currentQuestion.key === "soup_display") {
                    answers.soup = (button.innerText === "네, 좋아요!") ? "네" : "아니요";
                }
                
                currentQuestionIndex++;
                displayQuestion();
            });
        });
    } else {
        questionArea.innerHTML = '<p>모든 질문에 답하셨습니다!</p>';
        recommendButton.style.display = 'block';
    }
}

function getRecommendation() {
    resultArea.innerHTML = '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Loading...</span></div>';
    
    // --- Filtering Logic ---
    let currentCategory = answers.category;
    let currentSpicy = answers.spicy;
    let currentSoup = answers.soup;
    let currentAgeGroup = answers.age_group; 
    let currentMealTime = answers.meal_time;

    // Flatten foodData for easier filtering
    let allFoods = [];
    for (const catKey in foodData) {
        if (foodData[catKey]["네"] && foodData[catKey]["네"]["네"]) allFoods.push(...foodData[catKey]["네"]["네"]);
        if (foodData[catKey]["네"] && foodData[catKey]["네"]["아니요"]) allFoods.push(...foodData[catKey]["네"]["아니요"]);
        if (foodData[catKey]["아니요"] && foodData[catKey]["아니요"]["네"]) allFoods.push(...foodData[catKey]["아니요"]["네"]);
        if (foodData[catKey]["아니요"] && foodData[catKey]["아니요"]["아니요"]) allFoods.push(...foodData[catKey]["아니요"]["아니요"]);
    }

    const applyFilters = (category, spicy, soup, ageGroup, mealTime) => {
        return allFoods.filter(food => {
            const matchesCategory = (category === "아무거나" || food.category === category || (
                (category === "한식" && ["김치찌개", "부대찌개", "제육볶음", "닭갈비", "설렁탕", "갈비탕", "비빔밥", "불고기"].includes(food.name)) ||
                (category === "중식" && ["마라탕", "짬뽕", "마파두부", "울면", "짜장면", "탕수육"].includes(food.name)) ||
                (category === "일식" && ["탄탄멘", "매운돈코츠라멘", "우동", "라멘", "초밥", "돈까스"].includes(food.name)) ||
                (category === "양식" && ["아라비아따 파스타", "페퍼로니 피자", "크림 파스타", "피자", "스테이크"].includes(food.name)) ||
                (category === "아시아퓨전" && ["팟타이", "나시고랭", "쌀국수", "월남쌈"].includes(food.name)) ||
                (category === "분식" && ["떡볶이", "순대볶음", "어묵탕", "김밥"].includes(food.name))
            ));
            
            // Re-evaluating category matching with the nested structure
            let isFoodInSelectedCategory = false;
            if (category === "아무거나") {
                isFoodInSelectedCategory = true;
            } else {
                // Check if this food actually belongs to the selected category based on foodData structure
                if (foodData[category]) {
                    for (const s in foodData[category]) { // spicy
                        for (const h in foodData[category][s]) { // soup
                            if (foodData[category][s][h].some(item => item.name === food.name)) {
                                isFoodInSelectedCategory = true;
                                break;
                            }
                        }
                        if (isFoodInSelectedCategory) break;
                    }
                }
            }
            
            // Check spicy and soup based on foodData structure
            let matchesSpicySoup = false;
            if (isFoodInSelectedCategory) { // Only check if category matches
                if (foodData[food.category] && foodData[food.category][spicy] && foodData[food.category][spicy][soup]) {
                    matchesSpicySoup = foodData[food.category][spicy][soup].some(item => item.name === food.name);
                }
            }


            const matchesAge = (food.ageSuitability && food.ageSuitability.includes(ageGroup));
            const matchesMealTime = (mealTime === "시간은 중요하지 않아요!" || (food.mealTimeSuitability && food.mealTimeSuitability.includes(mealTime.split(' ')[1] || mealTime)));
            
            return isFoodInSelectedCategory && matchesSpicySoup && matchesAge && matchesMealTime;
        });
    };

    // Corrected filterFoods function
    const getFilteredFoods = (category, spicy, soup, ageGroup, mealTime) => {
        let foods = [];
        // If category is '아무거나', collect all foods, otherwise, collect from specific category
        const categoriesToSearch = (category === "아무거나") ? Object.keys(foodData) : [category];

        categoriesToSearch.forEach(cat => {
            if (foodData[cat] && foodData[cat][spicy] && foodData[cat][spicy][soup]) {
                foods.push(...foodData[cat][spicy][soup]);
            }
        });

        // Filter by age and meal time from this subset
        return foods.filter(food =>
            (food.ageSuitability && food.ageSuitability.includes(ageGroup)) &&
            (mealTime === "시간은 중요하지 않아요!" || (food.mealTimeSuitability && food.mealTimeSuitability.includes(mealTime.split(' ')[1] || mealTime)))
        );
    };


    // --- Fallback Mechanism ---
    let finalRecommendedFoods = [];

    // Attempt 1: Strict filtering
    finalRecommendedFoods = getFilteredFoods(currentCategory, currentSpicy, currentSoup, currentAgeGroup, currentMealTime);

    // Attempt 2: Relax meal_time if no results
    if (finalRecommendedFoods.length === 0 && currentMealTime !== "시간은 중요하지 않아요!") {
        console.log("No results, relaxing meal_time filter.");
        finalRecommendedFoods = getFilteredFoods(currentCategory, currentSpicy, currentSoup, currentAgeGroup, "시간은 중요하지 않아요!");
    }
    // Attempt 3: Relax age_group if no results
    if (finalRecommendedFoods.length === 0 && currentAgeGroup) { // Check if ageGroup was actually set
        console.log("No results, relaxing age_group filter.");
        // We need to get all foods matching category, spicy, soup, and meal_time (if relaxed)
        let foodsWithoutAge = [];
        const categoriesToSearch = (currentCategory === "아무거나") ? Object.keys(foodData) : [currentCategory];
        categoriesToSearch.forEach(cat => {
            if (foodData[cat] && foodData[cat][currentSpicy] && foodData[cat][currentSpicy][currentSoup]) {
                foodsWithoutAge.push(...foodData[cat][currentSpicy][currentSoup]);
            }
        });
        finalRecommendedFoods = foodsWithoutAge.filter(food =>
            (currentMealTime === "시간은 중요하지 않아요!" || (food.mealTimeSuitability && food.mealTimeSuitability.includes(currentMealTime.split(' ')[1] || currentMealTime)))
        );
        // If meal_time was relaxed in attempt 2, then we need to apply that relaxed meal_time here too.
        if (finalRecommendedFoods.length === 0 && currentMealTime !== "시간은 중요하지 않아요!") {
             finalRecommendedFoods = foodsWithoutAge.filter(food =>
                (food.mealTimeSuitability && food.mealTimeSuitability.includes(currentMealTime.split(' ')[1] || currentMealTime))
            );
        }
        if (finalRecommendedFoods.length === 0) { // If still nothing after meal_time relaxation
             finalRecommendedFoods = foodsWithoutAge;
        }

    }
    // Attempt 4: Relax spicy and soup if no results
    if (finalRecommendedFoods.length === 0) {
        console.log("No results, relaxing spicy/soup filter.");
        let foodsWithoutSpicySoup = [];
        const categoriesToSearch = (currentCategory === "아무거나") ? Object.keys(foodData) : [currentCategory];
        categoriesToSearch.forEach(cat => {
            if (foodData[cat]) { // Collect all foods from the category, regardless of spicy/soup
                if (foodData[cat]["네"] && foodData[cat]["네"]["네"]) foodsWithoutSpicySoup.push(...foodData[cat]["네"]["네"]);
                if (foodData[cat]["네"] && foodData[cat]["네"]["아니요"]) foodsWithoutSpicySoup.push(...foodData[cat]["네"]["아니요"]);
                if (foodData[cat]["아니요"] && foodData[cat]["아니요"]["네"]) foodsWithoutSpicySoup.push(...foodData[cat]["아니요"]["네"]);
                if (foodData[cat]["아니요"] && foodData[cat]["아니요"]["아니요"]) foodsWithoutSpicySoup.push(...foodData[cat]["아니요"]["아니요"]);
            }
        });
        finalRecommendedFoods = foodsWithoutSpicySoup.filter(food =>
            (food.ageSuitability && food.ageSuitability.includes(currentAgeGroup)) &&
            (currentMealTime === "시간은 중요하지 않아요!" || (food.mealTimeSuitability && food.mealTimeSuitability.includes(currentMealTime.split(' ')[1] || currentMealTime)))
        );
        // Need to re-relax age and meal time if they were relaxed before
        if (finalRecommendedFoods.length === 0) {
             finalRecommendedFoods = foodsWithoutSpicySoup; // If all filters relaxed except category
        }
    }
    // Attempt 5: Relax category if no results
    if (finalRecommendedFoods.length === 0) {
        console.log("No results, relaxing category filter.");
        finalRecommendedFoods = allFoods; // All foods available
    }

    // --- End Fallback Mechanism ---


    // Ensure uniqueness (needed if allFoods was used directly multiple times)
    const uniqueRecommendedFoods = Array.from(new Set(finalRecommendedFoods.map(food => food.name)))
                                     .map(name => finalRecommendedFoods.find(food => food.name === name));
    
    // Display only ONE random food from the final list
    if (uniqueRecommendedFoods.length > 0) {
        const randomIndex = Math.floor(Math.random() * uniqueRecommendedFoods.length);
        const food = uniqueRecommendedFoods[randomIndex];

        let naverMapLink = `https://map.naver.com/p/search/${food.name}`;
        let kakaoMapLink = `https://map.kakao.com/link/search/${food.name}`;
        let googleMapLink = `https://www.google.com/maps/search/?api=1&query=${food.name}`; // Google Maps link

        if (userCurrentLocation) {
            naverMapLink = `https://map.naver.com/p/search/${food.name}?c=${userCurrentLocation.longitude},${userCurrentLocation.latitude},15,0,0,0,dh`;
            kakaoMapLink = `https://map.kakao.com/link/search/${food.name}?x=${userCurrentLocation.longitude}&y=${userCurrentLocation.latitude}`;
            googleMapLink = `https://www.google.com/maps/search/?api=1&query=${food.name}&query_place_id=${food.name}&query_position=${userCurrentLocation.latitude},${userCurrentLocation.longitude}`; // More precise
        }

        resultArea.innerHTML = `
            <h2>오늘의 추천 메뉴는...</h2>
            <h3 class="display-5">${food.name}</h3>
            <div class="card my-4">
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-4">
                            <img src="${food.imageUrl}" class="img-fluid rounded" alt="${food.name}" style="max-width: 100%; height: 150px; object-fit: cover;">
                        </div>
                        <div class="col-md-8 text-start">
                            <p><strong>평점:</strong> ${food.rating} / 5.0</p>
                            <p><strong>음식 설명:</strong> ${food.description}</p>
                            <p><strong>대표 후기:</strong></p>
                            <ul>
                                ${food.reviews.map(review => `<li>${review}</li>`).join('')}
                            </ul>
                            <a href="${naverMapLink}" class="btn btn-success btn-sm me-2" target="_blank">네이버 지도에서 검색</a>
                            <a href="${kakaoMapLink}" class="btn btn-warning btn-sm me-2" target="_blank">카카오 지도에서 검색</a>
                            <a href="${googleMapLink}" class="btn btn-info btn-sm" target="_blank">구글 지도에서 검색</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else {
        // Fallback: This block should ideally not be reached if allFoods is not empty and fallback is robust.
        // But as a final safety net, this message can be shown.
        resultArea.innerHTML = `
            <h2>죄송합니다. 현재 조건에 맞는 추천 메뉴를 찾을 수 없습니다.</h2>
            <p>데이터베이스에 음식이 없거나 예상치 못한 오류가 발생했습니다.</p>
        `;
    }
}

recommendButton.addEventListener('click', getRecommendation);

// Initial call to display questions
displayQuestion();

// Geolocation API on page load
if (navigator.geolocation) {
    locationStatusMessage.innerText = '위치 정보를 가져오는 중입니다...';
    navigator.geolocation.getCurrentPosition(position => {
        userCurrentLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
        };
        locationStatusMessage.classList.remove('alert-info');
        locationStatusMessage.classList.add('alert-success');
        locationStatusMessage.innerText = '위치 정보를 성공적으로 가져왔습니다.';
        setTimeout(() => {
            locationStatusMessage.style.display = 'none';
        }, 3000);
    }, (error) => {
        locationStatusMessage.classList.remove('alert-info');
        locationStatusMessage.classList.add('alert-warning');
        if (error.code === error.PERMISSION_DENIED) {
            locationStatusMessage.innerText = '위치 정보 사용이 거부되었습니다. 지도 검색은 일반 검색으로 제공됩니다.';
        } else {
            locationStatusMessage.innerText = '위치 정보를 가져올 수 없습니다. 지도 검색은 일반 검색으로 제공됩니다.';
        }
    });
} else {
    locationStatusMessage.classList.remove('alert-info');
    locationStatusMessage.classList.add('alert-warning');
    locationStatusMessage.innerText = '이 브라우저에서는 위치 정보를 지원하지 않습니다. 지도 검색은 일반 검색으로 제공됩니다.';
}
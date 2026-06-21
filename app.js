// --- 초기 샘플 데이터 정의 ---
const DEFAULT_SAMPLES = [
  {
    id: 1,
    name: "미소식당",
    category: "한식",
    address: "북문 로터리 도보 2분",
    hours: "10:30 ~ 20:30 (매주 일요일 휴무)",
    menus: [
      { name: "제육볶음 정식", price: 8500 },
      { name: "우삼겹 된장찌개", price: 7500 }
    ],
    reviews: [
      { nickname: "학식탈출러", rating: 5, content: "제육볶음 불맛이 진짜 예술이에요! 공기밥도 무한리필이라 배터지게 먹을 수 있어요.", date: "2026-06-20" },
      { nickname: "혼밥의달인", rating: 4, content: "반찬도 깔끔하게 잘 나오고 이모님이 친절하셔서 집밥 생각날 때마다 옵니다.", date: "2026-06-19" }
    ]
  },
  {
    id: 2,
    name: "마라쿵푸",
    category: "중식",
    address: "공대 후문 편의점 옆 건물 2층",
    hours: "11:00 ~ 22:00",
    menus: [
      { name: "마라탕 (기본)", price: 8000 },
      { name: "꿔바로우 (소)", price: 12000 }
    ],
    reviews: [
      { nickname: "마라러버", rating: 5, content: "여기 마라탕 국물이 진짜 사골 베이스라 진하고 맛있어요! 꿔바로우도 겉바속촉 대박.", date: "2026-06-21" }
    ]
  },
  {
    id: 3,
    name: "파스타하우스",
    category: "양식",
    address: "경영관 뒷길 골목 초입",
    hours: "11:30 ~ 21:00 (브레이크타임 15:00~17:00)",
    menus: [
      { name: "베이컨 크림 파스타", price: 9500 },
      { name: "마르게리따 피자", price: 11000 }
    ],
    reviews: [
      { nickname: "로맨틱공대생", rating: 4, content: "데이트하기 좋은 분위기예요. 가격도 대학가 치고 합리적인 편입니다.", date: "2026-06-18" }
    ]
  },
  {
    id: 4,
    name: "김밥천국",
    category: "분식",
    address: "학생회관 앞 사거리 코너",
    hours: "08:00 ~ 22:00",
    menus: [
      { name: "원조김밥", price: 3000 },
      { name: "라볶이", price: 5500 },
      { name: "치즈돈까스", price: 8000 }
    ],
    reviews: [
      { nickname: "시험기간카공", rating: 5, content: "아침 일찍 문 열어서 시험기간에 김밥 포장하기 너무 좋아요. 이모님 손이 정말 빠르십니다.", date: "2026-06-21" }
    ]
  },
  {
    id: 5,
    name: "카페 숲",
    category: "카페",
    address: "중앙도서관 뒤 언덕길",
    hours: "09:00 ~ 21:00",
    menus: [
      { name: "아이스 아메리카노", price: 2500 },
      { name: "벨기에 수제 와플", price: 4500 }
    ],
    reviews: [
      { nickname: "도서관지킴이", rating: 4, content: "아아 고소하고 산미 적어서 제 스타일이에요. 창 밖 풍경 보면서 멍 때리기 좋습니다.", date: "2026-06-20" }
    ]
  }
];

// --- 전역 상태 관리 ---
const STORAGE_KEY = 'campus_restaurants_data';
let restaurants = [];
let selectedCategory = '전체';
let searchQuery = '';
let activeRestaurantId = null;
let selectedReviewRating = 0; // 작성 중인 리뷰의 별점
let selectedRegisterCategory = ''; // 등록 중인 식당의 카테고리

// --- 초기화 함수 ---
function init() {
  // 로컬 스토리지에 데이터가 있으면 불러오고, 없으면 샘플 데이터 사용
  const cachedData = localStorage.getItem(STORAGE_KEY);
  if (cachedData) {
    restaurants = JSON.parse(cachedData);
  } else {
    restaurants = [...DEFAULT_SAMPLES];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
  }

  // 라우터 바인딩
  window.addEventListener('hashchange', handleRoute);
  
  // 초기 렌더링
  handleRoute();
  
  // 메인 화면 이벤트 바인딩
  setupMainViewEvents();
  
  // 상세 화면 이벤트 바인딩
  setupDetailViewEvents();
  
  // 등록 화면 이벤트 바인딩
  setupRegisterViewEvents();
}

// --- SPA 라우팅 처리 ---
function handleRoute() {
  const hash = window.location.hash || '#main';
  
  // 모든 뷰 숨김
  document.querySelectorAll('.view').forEach(view => {
    view.classList.add('hidden');
    view.classList.remove('active');
  });

  if (hash.startsWith('#detail')) {
    // URL 형식: #detail/id
    const parts = hash.split('/');
    const id = parseInt(parts[1], 10);
    const restaurant = restaurants.find(r => r.id === id);
    
    if (restaurant) {
      activeRestaurantId = id;
      showDetailView(restaurant);
    } else {
      window.location.hash = '#main';
    }
  } else if (hash === '#register') {
    showRegisterView();
  } else {
    // 기본값: 메인 화면
    window.location.hash = '#main';
    showMainView();
  }
}

// --- 화면 전환 및 렌더링 함수들 ---

// 1. 메인 화면 활성화 및 렌더링
function showMainView() {
  const view = document.getElementById('main-view');
  view.classList.remove('hidden');
  // 부드러운 전환을 위해 reflow 후 active 클래스 부여
  setTimeout(() => view.classList.add('active'), 20);
  
  renderRestaurantGrid();
}

// 2. 상세 화면 활성화 및 렌더링
function showDetailView(restaurant) {
  const view = document.getElementById('detail-view');
  view.classList.remove('hidden');
  setTimeout(() => view.classList.add('active'), 20);

  // 정보 카드 렌더링
  const infoCard = document.getElementById('detail-info-card');
  infoCard.className = `restaurant-info-card cat-${restaurant.category}`;
  infoCard.innerHTML = `
    <div class="detail-info-header">
      <h1>${restaurant.name}</h1>
      <span class="category-tag">${restaurant.category}</span>
    </div>
    <div class="info-grid">
      <div class="info-label">📍 위치</div>
      <div class="info-value">${restaurant.address || '정보 없음'}</div>
      <div class="info-label">⏰ 영업시간</div>
      <div class="info-value">${restaurant.hours || '정보 없음'}</div>
    </div>
  `;

  // 대표 메뉴 렌더링
  const menuList = document.getElementById('detail-menu-list');
  if (restaurant.menus && restaurant.menus.length > 0) {
    menuList.innerHTML = restaurant.menus.map(menu => `
      <div class="menu-item">
        <span class="menu-name">${menu.name}</span>
        <span class="menu-price">${menu.price.toLocaleString()}원</span>
      </div>
    `).join('');
  } else {
    menuList.innerHTML = `<p class="no-reviews-placeholder">등록된 대표 메뉴 정보가 없습니다.</p>`;
  }

  // 리뷰 요약 정보 렌더링
  renderReviewSummary(restaurant);

  // 리뷰 목록 렌더링 (최신순)
  renderReviewList(restaurant);

  // 리뷰 폼 초기화
  resetReviewForm();
}

// 3. 등록 화면 활성화 및 렌더링
function showRegisterView() {
  const view = document.getElementById('register-view');
  view.classList.remove('hidden');
  setTimeout(() => view.classList.add('active'), 20);

  // 입력 폼 초기화
  document.getElementById('restaurant-register-form').reset();
  
  // 카테고리 선택 버튼 상태 초기화
  selectedRegisterCategory = '';
  document.querySelectorAll('.category-select-btn').forEach(btn => {
    btn.classList.remove('active');
  });
}

// --- 세부 기능 렌더링 로직 ---

// 식당 그리드 목록 렌더링
function renderRestaurantGrid() {
  const grid = document.getElementById('restaurant-grid');
  const emptyState = document.getElementById('empty-state');
  
  // 필터링 적용
  const filtered = restaurants.filter(r => {
    const matchCategory = selectedCategory === '전체' || r.category === selectedCategory;
    const matchSearch = r.name.toLowerCase().includes(searchQuery);
    return matchCategory && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  
  grid.innerHTML = filtered.map(r => {
    // 평균 별점 계산
    const avgRating = calculateAverageRating(r);
    const starText = avgRating > 0 ? avgRating.toFixed(1) : '평가 없음';
    
    // 대표 메뉴 정보 가져오기
    const mainMenu = r.menus && r.menus.length > 0 ? r.menus[0] : null;
    const menuSummary = mainMenu ? mainMenu.name : '등록 메뉴 없음';
    const menuPrice = mainMenu ? `${mainMenu.price.toLocaleString()}원` : '';

    return `
      <div class="restaurant-card cat-${r.category}" onclick="window.location.hash = '#detail/${r.id}'">
        <div>
          <div class="card-top">
            <span class="category-tag">${r.category}</span>
            <div class="card-rating-badge">
              <span class="card-rating-star">★</span>
              <span>${starText}</span>
            </div>
          </div>
          <h3>${r.name}</h3>
          <div class="card-address">
            <span>📍</span> <span>${r.address || '정보 없음'}</span>
          </div>
        </div>
        <div class="card-bottom-info">
          <span class="card-menu-summary">${menuSummary}</span>
          <span class="card-menu-price">${menuPrice}</span>
        </div>
      </div>
    `;
  }).join('');
}

// 리뷰 요약 및 평균 계산
function renderReviewSummary(restaurant) {
  const avg = calculateAverageRating(restaurant);
  const reviewCount = restaurant.reviews ? restaurant.reviews.length : 0;
  
  document.getElementById('detail-average-rating').textContent = avg > 0 ? avg.toFixed(1) : '0.0';
  document.getElementById('detail-review-count').textContent = `리뷰 ${reviewCount}개`;

  // 별점 시각화 (꽉 찬 별, 빈 별 조합)
  const starsContainer = document.getElementById('detail-stars-display');
  let starsHtml = '';
  const roundedAvg = Math.round(avg);
  for (let i = 1; i <= 5; i++) {
    if (i <= roundedAvg) {
      starsHtml += '<span class="star-on">★</span>';
    } else {
      starsHtml += '<span class="star-off">★</span>';
    }
  }
  starsContainer.innerHTML = starsHtml;
}

// 리뷰 목록 렌더링 (최신 날짜순)
function renderReviewList(restaurant) {
  const container = document.getElementById('review-list');
  const reviews = restaurant.reviews || [];

  if (reviews.length === 0) {
    container.innerHTML = `
      <div class="no-reviews-placeholder">
        📢 첫 번째 리뷰를 남겨보세요!
      </div>
    `;
    return;
  }

  // 날짜 기준으로 최신순 정렬하여 렌더링 (날짜 문자열 비교)
  const sortedReviews = [...reviews].sort((a, b) => new Date(b.date) - new Date(a.date));

  container.innerHTML = sortedReviews.map(review => {
    // 리뷰 개별 별점 생성
    let stars = '';
    for (let i = 1; i <= 5; i++) {
      stars += i <= review.rating ? '★' : '☆';
    }

    return `
      <div class="review-item">
        <div class="review-item-header">
          <div class="review-user-info">
            <span class="review-nickname">${escapeHtml(review.nickname)}</span>
            <span class="review-stars">${stars}</span>
          </div>
          <span class="review-date">${review.date}</span>
        </div>
        <p class="review-content">${escapeHtml(review.content)}</p>
      </div>
    `;
  }).join('');
}

// 평균 별점 도출 함수
function calculateAverageRating(restaurant) {
  if (!restaurant.reviews || restaurant.reviews.length === 0) return 0;
  const total = restaurant.reviews.reduce((sum, r) => sum + r.rating, 0);
  return total / restaurant.reviews.length;
}

// XSS 보안 대책 (HTML Escape)
function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// --- 이벤트 바인딩 및 이벤트 핸들러 로직 ---

// 1. 메인 뷰 이벤트들
function setupMainViewEvents() {
  // 실시간 검색 인풋 바인딩
  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderRestaurantGrid();
  });

  // 카테고리 필터 버튼들 바인딩
  const filterContainer = document.getElementById('category-filters');
  filterContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    
    // 버튼 스타일 활성화 변경
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // 필터 데이터 변경
    selectedCategory = btn.dataset.category;
    renderRestaurantGrid();
  });

  // 맛집 등록 플로팅 버튼(FAB) 클릭 바인딩
  document.getElementById('floating-register-btn').addEventListener('click', () => {
    window.location.hash = '#register';
  });
}

// 2. 상세 뷰 이벤트들
function setupDetailViewEvents() {
  // 목록으로 돌아가기 버튼
  document.getElementById('detail-back-btn').addEventListener('click', () => {
    window.location.hash = '#main';
  });

  // 별점 평점 선택기 상호작용 설정
  const starSelector = document.getElementById('star-selector');
  const stars = starSelector.querySelectorAll('.star-select');

  stars.forEach(star => {
    // 1) 마우스 진입 시 (Hover 피드백)
    star.addEventListener('mouseenter', () => {
      const hoverValue = parseInt(star.dataset.value, 10);
      stars.forEach(s => {
        const val = parseInt(s.dataset.value, 10);
        if (val <= hoverValue) {
          s.classList.add('hover');
        } else {
          s.classList.remove('hover');
        }
      });
    });

    // 2) 클릭했을 때 (별점 선택 고정)
    star.addEventListener('click', () => {
      selectedReviewRating = parseInt(star.dataset.value, 10);
      updateStarSelectorDisplay();
    });
  });

  // 마우스가 아예 별점 영역을 벗어났을 때 호버 효과 리셋
  starSelector.addEventListener('mouseleave', () => {
    stars.forEach(s => s.classList.remove('hover'));
  });

  // 리뷰 등록 서브밋 처리
  const submitBtn = document.getElementById('submit-review-btn');
  submitBtn.addEventListener('click', () => {
    const nicknameInput = document.getElementById('review-nickname');
    const contentTextarea = document.getElementById('review-content');

    const nickname = nicknameInput.value.trim();
    const content = contentTextarea.value.trim();

    // 빈 값 체크 검증 및 얼럿
    if (!nickname) {
      alert("닉네임을 입력해주세요.");
      nicknameInput.focus();
      return;
    }
    if (selectedReviewRating === 0) {
      alert("별점을 골라주세요.");
      return;
    }
    if (!content) {
      alert("내용을 입력해주세요.");
      contentTextarea.focus();
      return;
    }

    // 신규 리뷰 추가 대상 식당 찾기
    const restaurant = restaurants.find(r => r.id === activeRestaurantId);
    if (!restaurant) return;

    // 리뷰 객체 생성 및 상태 저장
    const newReview = {
      nickname: nickname,
      rating: selectedReviewRating,
      content: content,
      date: new Date().toISOString().split('T')[0] // 'YYYY-MM-DD'
    };

    if (!restaurant.reviews) {
      restaurant.reviews = [];
    }
    
    // 리스트 최상단(가장 최신)에 신규 리뷰 추가
    restaurant.reviews.unshift(newReview);
    
    // 스토리지 갱신
    localStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));

    // 상세화면 리프레시 (별점 요약 및 리스트)
    renderReviewSummary(restaurant);
    renderReviewList(restaurant);

    // 리뷰 입력 폼 리셋
    resetReviewForm();
  });
}

// 리뷰 폼 리셋
function resetReviewForm() {
  document.getElementById('review-nickname').value = '';
  document.getElementById('review-content').value = '';
  selectedReviewRating = 0;
  updateStarSelectorDisplay();
}

// 별점 선택기 UI 업데이트
function updateStarSelectorDisplay() {
  const stars = document.getElementById('star-selector').querySelectorAll('.star-select');
  stars.forEach(s => {
    const val = parseInt(s.dataset.value, 10);
    if (val <= selectedReviewRating) {
      s.classList.add('active');
    } else {
      s.classList.remove('active');
    }
  });
}

// 3. 맛집 등록 뷰 이벤트들
function setupRegisterViewEvents() {
  // 취소/메인 버튼
  document.getElementById('register-back-btn').addEventListener('click', () => {
    window.location.hash = '#main';
  });

  // 카테고리 선택 버튼 클릭
  const categorySelector = document.getElementById('register-category-selector');
  categorySelector.addEventListener('click', (e) => {
    const btn = e.target.closest('.category-select-btn');
    if (!btn) return;

    document.querySelectorAll('.category-select-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedRegisterCategory = btn.dataset.category;
  });

  // 맛집 등록 처리
  const submitRegisterBtn = document.getElementById('submit-register-btn');
  submitRegisterBtn.addEventListener('click', () => {
    const nameInput = document.getElementById('restaurant-name');
    const addressInput = document.getElementById('restaurant-address');
    const hoursInput = document.getElementById('restaurant-hours');
    const menuNameInput = document.getElementById('restaurant-menu-name');
    const menuPriceInput = document.getElementById('restaurant-menu-price');

    const name = nameInput.value.trim();
    const address = addressInput.value.trim();
    const hours = hoursInput.value.trim();
    const menuName = menuNameInput.value.trim();
    const menuPriceVal = menuPriceInput.value.trim();

    // 검증
    if (!name) {
      alert("이름을 입력해주세요.");
      nameInput.focus();
      return;
    }
    if (!selectedRegisterCategory) {
      alert("음식 종류(카테고리)를 선택해주세요.");
      return;
    }

    // 메뉴가 기입되었다면 메뉴 정보 파싱
    const menus = [];
    if (menuName) {
      const price = parseInt(menuPriceVal, 10) || 0;
      menus.push({ name: menuName, price: price });
    }

    // 신규 식당 ID 산출
    const nextId = restaurants.length > 0 ? Math.max(...restaurants.map(r => r.id)) + 1 : 1;

    const newRestaurant = {
      id: nextId,
      name: name,
      category: selectedRegisterCategory,
      address: address || "정보 없음",
      hours: hours || "정보 없음",
      menus: menus,
      reviews: [] // 등록 초기에는 리뷰가 없음
    };

    // 식당 목록 추가 및 저장
    restaurants.push(newRestaurant);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));

    // 메인으로 리다이렉트
    window.location.hash = '#main';
    
    // 알림 메시지 출력
    alert(`🎉 '${name}' 맛집이 성공적으로 등록되었습니다!`);
  });
}

// 앱 실행
document.addEventListener('DOMContentLoaded', init);

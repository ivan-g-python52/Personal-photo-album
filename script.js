let photos = JSON.parse(localStorage.getItem('photos')) || [];
let likes = JSON.parse(localStorage.getItem('likes')) || {};
let selectedTags = new Set();
let currentYearFilter = 'all';
let currentSearchTerm = '';
let currentTagFilter = null;
const gallery = document.getElementById('gallery');
const tagsList = document.getElementById('tags-list');
const searchInput = document.getElementById('search-title');
const yearFilter = document.getElementById('year-filter');
const openAddFormBtn = document.getElementById('open-add-form');
const closeAddBtn = document.getElementById('close-add');
const closeViewBtn = document.getElementById('close-view');
const addPopup = document.getElementById('add-popup');
const viewPopup = document.getElementById('view-popup');
const addPhotoForm = document.getElementById('add-photo-form');
const photoUrlInput = document.getElementById('photo-url');
const photoTitleInput = document.getElementById('photo-title');
const photoLocationInput = document.getElementById('photo-location');
const photoYearInput = document.getElementById('photo-year');
const photoTagsInput = document.getElementById('photo-tags');
const photoDescriptionInput = document.getElementById('photo-description');
const popupImage = document.getElementById('popup-image');
const popupTitle = document.getElementById('popup-title');
const popupLocation = document.getElementById('popup-location');
const popupYear = document.getElementById('popup-year');
const popupTags = document.getElementById('popup-tags');
const popupDescription = document.getElementById('popup-description');
const popupLikeBtn = document.getElementById('popup-like');
const popupLikeCount = document.getElementById('popup-like-count');

let currentViewPhotoId = null;




function init() {
    if (photos.length === 0) {
        photos = getDefaultPhotos();
        savePhotosToLocalStorage();
    }
    if (!likes || typeof likes !== 'object') {
        likes = {};
    }
    setupYearFilter();
    renderGallery();
    renderTags();
    setupEventListeners();
}

// Фото для примера
function getDefaultPhotos() {
    return [
        {
            id: Date.now() + 1,
            url: 'https://gv-images.viamichelin.com/images/michelin_guide/max/Img_67102.jpg?width=1920&format=auto',
            title: 'Горное озеро',
            location: 'Альпы, Швейцария',
            year: 2023,
            tags: ['горы', 'озеро', 'природа', 'путешествия'],
            description: 'Невероятно красивое горное озеро в швейцарских Альпах.',
            likes: 5
        },
        {
            id: Date.now() + 2,
            url: 'https://img.freepik.com/free-photo/view-sunset-new-york-city_23-2151278443.jpg?semt=ais_hybrid',
            title: 'Закат в городе',
            location: 'Нью-Йорк, США',
            year: 2024,
            tags: ['город', 'закат', 'небоскребы', 'архитектура'],
            description: 'Закат над небоскребами Манхэттена.',
            likes: 3
        },
        {
            id: Date.now() + 3,
            url: 'https://avatars.mds.yandex.net/get-altay/777564/2a0000018861a15ba9f751d423807a9366f5/XXL_height',
            title: 'Пляжный отдых',
            location: 'Мальдивы',
            year: 2022,
            tags: ['пляж', 'море', 'отпуск', 'тропики'],
            description: 'Идеальный пляж с белым песком и бирюзовой водой.',
            likes: 8
        }
    ];
}

function setupYearFilter() {
    while (yearFilter.options.length > 1) {
        yearFilter.remove(1);
    }
    const years = [...new Set(photos.map(photo => photo.year))].sort((a, b) => b - a);
    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    });
}

function renderGallery() {
    gallery.innerHTML = '';
    const filteredPhotos = photos.filter(photo => {
        if (currentSearchTerm && !photo.title.toLowerCase().includes(currentSearchTerm.toLowerCase())) {
            return false;
        }
        if (currentYearFilter !== 'all' && photo.year != currentYearFilter) {
            return false;
        }
        if (currentTagFilter && !photo.tags.includes(currentTagFilter)) {
            return false;
        }
        return true;
    });
    
    filteredPhotos.forEach(photo => {
        const photoCard = document.createElement('div');
        photoCard.className = 'photo-card';
        photoCard.dataset.id = photo.id;
        const likesCount = likes[photo.id] !== undefined ? likes[photo.id] : photo.likes;
        photoCard.innerHTML = `
            <div class="photo-thumb" style="background-image: url('${photo.url}')"></div>
            <div class="photo-info">
                <h3>${photo.title}</h3>
                ${photo.location ? `<p class="location">${photo.location}</p>` : ''}
                <span class="year">${photo.year}</span>
                <div class="tags-container" style="margin-top: 8px;">
                    ${photo.tags.map(tag => `<span class="view-tag">${tag}</span>`).join('')}
                </div>
                <div style="margin-top: 8px; color: var(--danger);">
                    ❤️ ${likesCount}
                </div>
            </div>
        `;
        gallery.appendChild(photoCard);
    });
}

function renderTags() {
    tagsList.innerHTML = '';
    const allTags = [];
    photos.forEach(photo => {
        if (photo.tags && Array.isArray(photo.tags)) {
            allTags.push(...photo.tags);
        }
    });
    const uniqueTags = [...new Set(allTags)].sort();
    uniqueTags.forEach(tag => {
        const li = document.createElement('li');
        li.className = `tag-item ${currentTagFilter === tag ? 'active' : ''}`;
        li.textContent = tag;
        li.dataset.tag = tag;
        tagsList.appendChild(li);
    });
}

function savePhotosToLocalStorage() {
    localStorage.setItem('photos', JSON.stringify(photos));
}

function saveLikesToLocalStorage() {
    localStorage.setItem('likes', JSON.stringify(likes));
}

function openAddPopup() {
    addPopup.classList.remove('hidden');
}

function closeAddPopup() {
    addPopup.classList.add('hidden');
    addPhotoForm.reset();
}

function toggleLike() {
    if (!currentViewPhotoId) return;
    const photo = photos.find(p => p.id == currentViewPhotoId);
    if (!photo) return;
    const hasLiked = localStorage.getItem(`liked_${currentViewPhotoId}`) === 'true';
    const currentLikes = likes[currentViewPhotoId] !== undefined ? likes[currentViewPhotoId] : photo.likes;
    if (hasLiked) {
        likes[currentViewPhotoId] =currentLikes - 1;
        localStorage.setItem(`liked_${currentViewPhotoId}`, 'false');
        popupLikeCount.textContent =currentLikes - 1;
        popupLikeBtn.classList.remove('liked');
    } else {
        likes[currentViewPhotoId] = currentLikes + 1;
        localStorage.setItem(`liked_${currentViewPhotoId}`, 'true');
        popupLikeCount.textContent = currentLikes + 1;
        popupLikeBtn.classList.add('liked');
    }
    renderGallery();
    saveLikesToLocalStorage();
}

function openViewPopup(photoId) {
    const photo = photos.find(p => p.id == photoId);
    if (!photo) return;
    currentViewPhotoId = photoId;
    popupImage.src = photo.url;
    popupImage.alt = photo.title;
    popupTitle.textContent = photo.title;
    popupLocation.textContent = photo.location || 'Не указано';
    popupYear.textContent = photo.year;
    popupDescription.textContent = photo.description || 'Нет описания';
    popupTags.innerHTML = '';
    if (photo.tags && photo.tags.length > 0) {
        photo.tags.forEach(tag => {
            const tagSpan = document.createElement('span');
            tagSpan.className = 'view-tag';
            tagSpan.textContent = tag;
            popupTags.appendChild(tagSpan);
        });
    }
    const currentLikes = likes[photoId] !== undefined ? likes[photoId] : photo.likes;
    popupLikeCount.textContent = currentLikes;
    const hasLiked = localStorage.getItem(`liked_${photoId}`) === 'true';
    popupLikeBtn.classList.toggle('liked', hasLiked);

    let deleteBtn = document.getElementById('popup-delete');
    if (!deleteBtn) {
        deleteBtn = document.createElement('button');
        deleteBtn.id = 'popup-delete';
        deleteBtn.className = 'delete-btn small';
        deleteBtn.textContent = '🗑️ Удалить';
        deleteBtn.onclick = deletePhoto;

        const style = document.createElement('style');
        style.textContent = `
            .delete-btn {
                background: none;
                border: 2px solid var(--danger);
                color: var(--danger);
                padding: 6px 14px;
                border-radius: 30px;
                font-size: 0.95rem;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 6px;
            }
            .delete-btn.small {
                position: absolute;
                top: 16px;
                right: 100px;
                padding: 4px 10px;
                font-size: 0.9rem;
            }
            .delete-btn:hover {
                background: var(--danger);
                color: white;
            }
        `;
        document.head.appendChild(style);
        
        const viewDetails = document.querySelector('.view-details');
        viewDetails.appendChild(deleteBtn);
    } else {
        deleteBtn.onclick = deletePhoto;
    }
    
    viewPopup.classList.remove('hidden');
}

function closeViewPopup() {
    viewPopup.classList.add('hidden');
}

function deletePhoto() {
    if (!currentViewPhotoId) return;
    if (confirm('Вы уверены, что хотите удалить эту фотографию?')) {
        photos = photos.filter(photo => photo.id != currentViewPhotoId);
        if (likes[currentViewPhotoId]) {
            delete likes[currentViewPhotoId];
        }
        localStorage.removeItem(`liked_${currentViewPhotoId}`);
        savePhotosToLocalStorage();
        saveLikesToLocalStorage();
        setupYearFilter();
        renderGallery();
        renderTags();
        closeViewPopup();
        alert('Фотография успешно удалена!');
    }
}

function setupEventListeners() {
    openAddFormBtn.addEventListener('click', openAddPopup);
    closeAddBtn.addEventListener('click', closeAddPopup);
    closeViewBtn.addEventListener('click', closeViewPopup);
    addPhotoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const url = photoUrlInput.value.trim();
        const title = photoTitleInput.value.trim();
        const location = photoLocationInput.value.trim();
        const year = parseInt(photoYearInput.value);
        const tags = photoTagsInput.value
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0);
        const description = photoDescriptionInput.value.trim();
        if (!url || !title || !year) {
            alert('Пожалуйста, заполните обязательные поля (ссылка, название, год)');
            return;
        }
        if (year < 1900 || year > 2030) {
            alert('Год должен быть между 1900 и 2030');
            return;
        }
        const newPhoto = {
            id: Date.now(),
            url,
            title,
            location: location || '',
            year,
            tags,
            description: description || '',
            likes: 0
        };
        photos.push(newPhoto);
        savePhotosToLocalStorage();
        setupYearFilter();
        renderGallery();
        renderTags();
        closeAddPopup();
    });
    searchInput.addEventListener('input', function() {
        currentSearchTerm = this.value;
        currentTagFilter = null;
        renderGallery();
        renderTags();
    });
    yearFilter.addEventListener('change', function() {
        currentYearFilter = this.value;
        currentTagFilter = null;
        renderGallery();
        renderTags();
    });
    tagsList.addEventListener('click', function(e) {
        if (e.target.classList.contains('tag-item')) {
            const tag = e.target.dataset.tag;
            if (currentTagFilter === tag) {
                currentTagFilter = null;
            } else {
                currentTagFilter = tag;
            }
            renderGallery();
            renderTags();
        }
    });
    gallery.addEventListener('click', function(e) {
        const photoCard = e.target.closest('.photo-card');
        if (photoCard) {
            const photoId = photoCard.dataset.id;
            openViewPopup(photoId);
        }
    });
    popupLikeBtn.addEventListener('click', toggleLike);
    addPopup.addEventListener('click', function(e) {
        if (e.target === addPopup) {
            closeAddPopup();
        }
    });
    viewPopup.addEventListener('click', function(e) {
        if (e.target === viewPopup) {
            closeViewPopup();
        }
    });
}

init();
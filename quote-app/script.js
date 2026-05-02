// DOM Elements
const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const newQuoteBtn = document.getElementById('newQuoteBtn');
const favoriteBtn = document.getElementById('favoriteBtn');
const shareBtn = document.getElementById('shareBtn');
const shareMenu = document.getElementById('shareMenu');
const shareTwitter = document.getElementById('shareTwitter');
const shareWhatsapp = document.getElementById('shareWhatsapp');
const copyQuote = document.getElementById('copyQuote');
const viewFavoritesBtn = document.getElementById('viewFavoritesBtn');
const favoritesModal = document.getElementById('favoritesModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const favoritesList = document.getElementById('favoritesList');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// State
let currentQuote = { text: '', author: '' };
let favorites = JSON.parse(localStorage.getItem('quoteFavorites')) || [];

// Fallback quotes in case API fails
const fallbackQuotes = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle" },
    { text: "Do not go where the path may lead, go instead where there is no path and leave a trail.", author: "Ralph Waldo Emerson" }
];

// Initialize
function init() {
    loadQuote();
    renderFavorites();
    
    // Event Listeners
    newQuoteBtn.addEventListener('click', loadQuote);
    favoriteBtn.addEventListener('click', toggleFavorite);
    
    // Share Menu Toggle
    shareBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        shareMenu.classList.toggle('active');
    });
    
    document.addEventListener('click', (e) => {
        if (!shareMenu.contains(e.target) && e.target !== shareBtn) {
            shareMenu.classList.remove('active');
        }
    });

    // Share Actions
    copyQuote.addEventListener('click', copyToClipboard);
    
    // Modal
    viewFavoritesBtn.addEventListener('click', () => {
        favoritesModal.classList.remove('hidden');
        renderFavorites();
    });
    
    closeModalBtn.addEventListener('click', () => {
        favoritesModal.classList.add('hidden');
    });
    
    // Close modal on outside click
    favoritesModal.addEventListener('click', (e) => {
        if (e.target === favoritesModal) {
            favoritesModal.classList.add('hidden');
        }
    });
}

// Fetch and Display Quote
async function loadQuote() {
    // Hide current quote for transition
    quoteText.classList.remove('visible');
    quoteAuthor.classList.remove('visible');
    
    try {
        const response = await fetch('https://dummyjson.com/quotes/random');
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        
        currentQuote = {
            text: data.quote,
            author: data.author
        };
    } catch (error) {
        console.error('Failed to fetch quote, using fallback', error);
        const randomFallback = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
        currentQuote = randomFallback;
    }

    // Update DOM after a slight delay for smooth transition
    setTimeout(() => {
        quoteText.textContent = `"${currentQuote.text}"`;
        quoteAuthor.textContent = `- ${currentQuote.author}`;
        
        // Show new quote
        quoteText.classList.add('visible');
        quoteAuthor.classList.add('visible');
        
        updateFavoriteButtonState();
        updateShareLinks();
    }, 400);
}

// Share Functions
function updateShareLinks() {
    const text = encodeURIComponent(`"${currentQuote.text}" - ${currentQuote.author}`);
    shareTwitter.href = `https://twitter.com/intent/tweet?text=${text}`;
    shareWhatsapp.href = `https://api.whatsapp.com/send?text=${text}`;
}

async function copyToClipboard() {
    const textToCopy = `"${currentQuote.text}" - ${currentQuote.author}`;
    try {
        await navigator.clipboard.writeText(textToCopy);
        showToast('Quote copied to clipboard!');
        shareMenu.classList.remove('active');
    } catch (err) {
        showToast('Failed to copy quote');
    }
}

// Favorites Functions
function toggleFavorite() {
    const existsIndex = favorites.findIndex(f => f.text === currentQuote.text);
    
    if (existsIndex >= 0) {
        favorites.splice(existsIndex, 1);
        favoriteBtn.classList.remove('favorited');
        favoriteBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
        showToast('Removed from favorites');
    } else {
        favorites.push(currentQuote);
        favoriteBtn.classList.add('favorited');
        favoriteBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
        showToast('Added to favorites');
    }
    
    saveFavorites();
}

function updateFavoriteButtonState() {
    const isFavorite = favorites.some(f => f.text === currentQuote.text);
    if (isFavorite) {
        favoriteBtn.classList.add('favorited');
        favoriteBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
    } else {
        favoriteBtn.classList.remove('favorited');
        favoriteBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
    }
}

function saveFavorites() {
    localStorage.setItem('quoteFavorites', JSON.stringify(favorites));
    renderFavorites();
}

function removeFavorite(index) {
    favorites.splice(index, 1);
    saveFavorites();
    updateFavoriteButtonState();
    showToast('Removed from favorites');
}

function renderFavorites() {
    favoritesList.innerHTML = '';
    
    if (favorites.length === 0) {
        favoritesList.innerHTML = `
            <div class="empty-state">
                <i class="fa-regular fa-heart" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>No favorite quotes yet.</p>
                <p style="font-size: 0.9rem; margin-top: 0.5rem; opacity: 0.7;">Click the heart icon on a quote to save it here.</p>
            </div>
        `;
        return;
    }
    
    favorites.forEach((quote, index) => {
        const item = document.createElement('div');
        item.className = 'favorite-item';
        
        item.innerHTML = `
            <div class="favorite-item-text">
                <p class="fav-quote">"${quote.text}"</p>
                <p class="fav-author">- ${quote.author}</p>
            </div>
            <button class="remove-fav-btn" onclick="removeFavorite(${index})" title="Remove">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        
        favoritesList.appendChild(item);
    });
}

// Global scope expose for inline onclick
window.removeFavorite = removeFavorite;

// Toast Notification
let toastTimeout;
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Boot up
document.addEventListener('DOMContentLoaded', init);

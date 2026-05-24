function qsToObj(qs) {
	const params = new URLSearchParams(qs);
	const out = {};
	for (const [k, v] of params.entries()) out[k] = v;
	return out;
}

function initPlayerFromQuery() {
	const params = qsToObj(location.search);
	const audio = document.getElementById('audio-player');
	if (!audio) return;

	const titleEl = document.getElementById('now-title');
	const subEl = document.getElementById('now-sub');
	const artImg = document.getElementById('player-art-img');
	const playBtn = document.getElementById('play');

	if (params.title) titleEl.textContent = decodeURIComponent(params.title);
	if (params.artist) subEl.textContent = decodeURIComponent(params.artist) + (params.album ? ' · ' + decodeURIComponent(params.album) : '');
	if (params.img) artImg.src = params.img;
	if (params.src) {
		audio.src = params.src;
		audio.load();
	}

	function updatePlayButton() {
		playBtn.textContent = audio.paused ? '▶' : '❚❚';
	}

	playBtn.addEventListener('click', () => {
		if (audio.paused) audio.play().catch(() => {});
		else audio.pause();
		updatePlayButton();
	});

	audio.addEventListener('play', updatePlayButton);
	audio.addEventListener('pause', updatePlayButton);
}

document.addEventListener('DOMContentLoaded', () => {
	initPlayerFromQuery();
	initSearch();
	initAuth();
	enforceAdminAccess();
});

function initAuth() {
	const form = document.querySelector('.auth-form');
	if (!form) return;

	const adminEmail = 'careyalejandre@yahoo.com';
	const adminPassword = 'carey123456';

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		const formData = new FormData(form);
		const email = String(formData.get('email') || '').trim();
		const password = String(formData.get('password') || '').trim();

		if (email === adminEmail && password === adminPassword) {
			localStorage.setItem('isAdmin', 'true');
			location.href = 'Admin.html';
			return;
		}

		localStorage.setItem('isAdmin', 'false');
		location.href = 'Home.html';
	});
}

function enforceAdminAccess() {
	const adminPage = document.body.dataset.adminPage === 'true';
	if (!adminPage) return;

	const isAdmin = localStorage.getItem('isAdmin') === 'true';
	if (!isAdmin) {
		location.href = 'index.html';
	}
}

function initSearch() {
	const input = document.getElementById('global-search');
	if (!input) return;

	const grids = Array.from(document.querySelectorAll('.cards-grid, #library-grid'));

	function normalizeText(card) {
		const parts = [];
		if (card.dataset.title) parts.push(card.dataset.title);
		if (card.dataset.artist) parts.push(card.dataset.artist);
		const titleEl = card.querySelector('.card-title');
		if (titleEl) parts.push(titleEl.innerText);
		const subEl = card.querySelector('.card-sub');
		if (subEl) parts.push(subEl.innerText);
		return parts.join(' ').toLowerCase();
	}

	function applyFilter(raw) {
		const q = (raw || '').trim().toLowerCase();
		const tokens = q.split(/\s+/).filter(Boolean);
		grids.forEach(grid => {
			const cards = Array.from(grid.querySelectorAll('.card'));
			cards.forEach(card => {
				const hay = normalizeText(card);
				const match = tokens.length === 0 || tokens.every(t => hay.includes(t));
				card.style.display = match ? '' : 'none';
			});
		});
	}

	// debounce to avoid expensive updates on fast typing
	let timer = null;
	input.addEventListener('input', () => {
		clearTimeout(timer);
		timer = setTimeout(() => applyFilter(input.value), 150);
	});

	// allow initial filter from query param `q`
	const params = new URLSearchParams(location.search);
	if (params.get('q')) {
		input.value = params.get('q');
		applyFilter(input.value);
	}
}

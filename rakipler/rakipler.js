document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('rakipler-container');
    const saveBtn = document.getElementById('save-all-btn');
    const modal = document.getElementById('raki-modal');
    const newRakiName = document.getElementById('new-raki-name');
    const newRakiVotes = document.getElementById('new-raki-votes');
    const confirmRakiBtn = document.getElementById('btn-raki-confirm');
    const cancelRakiBtn = document.getElementById('btn-raki-cancel');

    let categories = [];
    let ourVotes = {};
    let rakiData = {};
    let activeCategoryId = null;

    function escapeHtml(value) {
        const element = document.createElement('div');
        element.textContent = String(value);
        return element.innerHTML;
    }

    // 1. Verileri Yükle
    init();

    async function init() {
        try {
            // Kategorileri al
            const catRes = await fetch('../data.json');
            const catData = await catRes.json();
            categories = catData.categories;

            // Bizim oylarımızı al
            const voteRes = await fetch('../api.php');
            ourVotes = await voteRes.json();

            // Rakiplerin verilerini al
            const rakiRes = await fetch('../api.php?action=get_rakipler');
            rakiData = await rakiRes.json();

            document.getElementById('loading').remove();
            renderSections();
        } catch (error) {
            console.error("Yükleme hatası:", error);
            container.innerHTML = '<div style="color:#ef4444; text-align:center; padding:20px;">Veriler yüklenemedi.</div>';
        }
    }

    function renderSections() {
        container.innerHTML = '';
        categories.forEach(cat => {
            const section = document.createElement('div');
            section.className = 'rakipler-section';
            
            // Bu kategoriye ait rakipler
            const rakipler = rakiData[cat.id] || [];
            
            // Bizim oyumuz
            const myVote = ourVotes[cat.id] || 0;

            let rakiHtml = rakipler.map((raki, index) => {
                const gap = myVote - raki.votes;
                const gapClass = gap >= 0 ? 'gap-value' : 'gap-danger';
                return `
                    <div class="raki-item">
                        <div class="raki-name">
                            ${escapeHtml(raki.name)}
                            <div class="gap-info">Fark: <span class="${gapClass}" id="gap-${cat.id}-${index}">${gap > 0 ? '+' : ''}${gap}</span></div>
                        </div>
                        <div class="raki-votes">
                            <input type="number" class="raki-input" value="${raki.votes}" 
                                data-cat="${cat.id}" data-index="${index}" data-myvote="${myVote}">
                        </div>
                        <div class="delete-btn" onclick="deleteRaki('${cat.id}', ${index})" title="Sil">
                            <i class="fa-solid fa-xmark"></i>
                        </div>
                    </div>
                `;
            }).join('');

            if (rakipler.length === 0) {
                rakiHtml = '<div style="color:var(--text-secondary); font-size:0.9rem; text-align:center; padding:20px; opacity: 0.6;">Henüz rakip eklenmemiş. "+ Ekle" butonu ile başlayın.</div>';
            }

            section.innerHTML = `
                <div class="section-header">
                    <div class="category-name">${escapeHtml(cat.name)}</div>
                    <button class="add-raki-btn" onclick="openAddModal('${cat.id}')">+ Ekle</button>
                </div>
                <div class="bizim-skor" style="font-size: 0.85rem; background: rgba(52, 211, 153, 0.1); padding: 8px 12px; border-radius: 8px; margin-bottom: 10px; color: #34d399; font-weight: 600;">
                    BİZİM OYUMUZ: ${myVote}
                </div>
                <div class="raki-list">
                    ${rakiHtml}
                </div>
            `;
            container.appendChild(section);
        });

        // Input değişikliğini yakala (Anlık fark hesaplama)
        document.querySelectorAll('.raki-input').forEach(input => {
            input.addEventListener('input', (e) => {
                const cat = e.target.dataset.cat;
                const index = e.target.dataset.index;
                const myVote = parseInt(e.target.dataset.myvote);
                const val = parseInt(e.target.value) || 0;
                
                rakiData[cat][index].votes = val;
                
                // Farkı anlık güncelle
                const gapEl = document.getElementById(`gap-${cat}-${index}`);
                if (gapEl) {
                    const gap = myVote - val;
                    gapEl.textContent = (gap > 0 ? '+' : '') + gap;
                    gapEl.className = gap >= 0 ? 'gap-value' : 'gap-danger';
                }
            });
        });
    }

    // Modal Fonksiyonları
    window.openAddModal = (catId) => {
        activeCategoryId = catId;
        newRakiName.value = '';
        newRakiVotes.value = '';
        modal.style.display = 'flex';
        newRakiName.focus();
    };

    window.closeModal = () => {
        modal.style.display = 'none';
        activeCategoryId = null;
    };

    cancelRakiBtn.addEventListener('click', closeModal);

    confirmRakiBtn.addEventListener('click', () => {
        if (!newRakiName.value || !activeCategoryId) return;

        if (!rakiData[activeCategoryId]) rakiData[activeCategoryId] = [];
        
        rakiData[activeCategoryId].push({
            name: newRakiName.value,
            votes: parseInt(newRakiVotes.value) || 0
        });

        closeModal();
        renderSections();
    });

    window.deleteRaki = (catId, index) => {
        if (confirm('Bu rakibi silmek istediğinize emin misiniz?')) {
            rakiData[catId].splice(index, 1);
            renderSections();
        }
    };

    saveBtn.addEventListener('click', () => {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> KAYDEDİLİYOR...';

        fetch('../api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'save_rakipler', data: rakiData })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                alert('Tüm rakip verileri başarıyla kaydedildi.');
            }
        })
        .catch(err => alert('Hata oluştu: ' + err))
        .finally(() => {
            saveBtn.disabled = false;
            saveBtn.innerHTML = '<i class="fa-solid fa-cloud-upload"></i> TÜMÜNÜ KAYDET';
        });
    });
    
    // UI için modal dışı tıklama
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
});

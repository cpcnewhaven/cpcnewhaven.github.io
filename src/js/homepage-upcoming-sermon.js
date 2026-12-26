document.addEventListener('DOMContentLoaded', function() {
    var widget = document.getElementById('upcoming-sermon-widget');
    if (!widget) return;

    fetch('./data/homepage-upcoming-sermon.json', { cache: 'no-cache' })
        .then(function(response) {
            if (!response.ok) {
                throw new Error('Failed to fetch upcoming sermon');
            }
            return response.json();
        })
        .then(function(data) {
            var sermon = Array.isArray(data) ? data.find(function(item) {
                return item && item.active;
            }) : data;

            if (!sermon) {
                widget.innerHTML = '<p class="upcoming-sermon-empty">No upcoming sermon is available right now.</p>';
                return;
            }

            var dateParts = sermon.date.split('-').map(Number);
            var sermonDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
            // Hide the whole section once the sermon's Sunday (New Haven time) has passed.
            var churchDay = new Intl.DateTimeFormat('en-CA', {
                timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
            }).format(new Date());
            if (sermon.date < churchDay) {
                widget.closest('section').style.display = 'none';
                return;
            }

            var formattedDate = sermonDate.toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });

            var link = function(url, name, label) {
                return url ? `<a class="upcoming-sermon-link ${name}" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>` : '';
            };

            widget.innerHTML = `
                <article class="upcoming-sermon-card">
                    <div class="upcoming-sermon-pill">Upcoming Sermon</div>
                    <h3 class="upcoming-sermon-title">${sermon.title}</h3>
                    <p class="upcoming-sermon-scripture">${sermon.scripture}</p>
                    <p class="upcoming-sermon-author">${sermon.author}</p>
                    <p class="upcoming-sermon-date">${formattedDate}</p>
                    <div class="upcoming-sermon-actions">
                        ${link(sermon.youtube_url, 'preview', 'Preview')}
                        ${link(sermon.bulletin_url, 'bulletin', 'Bulletin')}
                        <a class="upcoming-sermon-link sermons" href="sunday-sermons.html">All Sermons</a>
                    </div>
                </article>
            `;
        })
        .catch(function(error) {
            console.error('Error loading upcoming sermon:', error);
            widget.innerHTML = '<p class="upcoming-sermon-empty">Unable to load the upcoming sermon right now.</p>';
        });
});

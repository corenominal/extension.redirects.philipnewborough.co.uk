// Vars used through site
const spinner = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>';

// Notifications
function notify_send(msg = 'Nothing to see here.', color = 'dark', delay = 5){
    const container = document.getElementById('toast-container');

    const toastEl = document.createElement('div');
    toastEl.className = `toast text-bg-${color}`;
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');
    toastEl.innerHTML = `<div class="toast-body">${msg}</div>`;
    container.appendChild(toastEl);

    const toast = new bootstrap.Toast(toastEl, {
        autohide: delay > 0,
        delay: delay * 1000,
    });
    toast.show();

    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

document.addEventListener('DOMContentLoaded', function(){
    // Set the URL value from local storage
    chrome.storage.local.get(['redirect_url']).then((result) => {
        document.getElementById('url').value = result.redirect_url;
    });

    // Get the API key and user UUID from local storage and test
    chrome.storage.local.get(['apikey', 'user_uuid']).then((result) => {
        if(!result.apikey || !result.user_uuid){
            document.getElementById('settings').className = 'd-block';
            document.getElementById('redirectform').className = 'd-none';
        } else {
            document.getElementById('apikey').value = result.apikey;
            document.getElementById('user_uuid').value = result.user_uuid;
            // Get existing tags
            get_existing_tags();
        }
    });

    // Set the API key
    document.addEventListener('click', function(event) {
        if(event.target.closest('#btn-save-apikey')){
            event.preventDefault();
            const apikey = document.getElementById('apikey').value.trim();
            const userUuid = document.getElementById('user_uuid').value.trim();
            if(!userUuid){
                notify_send('User UUID is required.', 'danger', 3);
                return;
            }
            if(!apikey){
                notify_send('API Key is required.', 'danger', 3);
                return;
            }
            chrome.storage.local.set({apikey: apikey, user_uuid: userUuid}).then(() => {
                // Notify user
                notify_send('Settings saved successfully!', 'success', 2);
                // Change view
                document.getElementById('settings').className = 'd-none';
                document.getElementById('redirectform').className = 'd-block';
            });
        }
    });

    // Close extension window
    document.addEventListener('click', function(event) {
        if(event.target.closest('#btn-close')){
            event.preventDefault();
            window.close();
        }
    });

    // Show settings
    document.addEventListener('click', function(event) {
        if(event.target.closest('#btn-settings')){
            const settings = document.getElementById('settings');
            const redirectform = document.getElementById('redirectform');
            if(settings.classList.contains('d-none')){
                settings.className = 'd-block';
                redirectform.className = 'd-none';
            } else {
                settings.className = 'd-none';
                redirectform.className = 'd-block';
            }
        }
    });

    // Focus on phrase
    document.getElementById('phrase').focus();

    // Save the redirect
    document.addEventListener('submit', function(event) {
        if(event.target.matches('#form-redirect')){
            event.preventDefault();
            // Test the phrase
            if(document.getElementById('phrase').value === ''){
                notify_send('No phrase provided.', 'danger', 2);
                return;
            }
            // Test the url
            if(document.getElementById('url').value === ''){
                notify_send('No URL provided.', 'danger', 2);
                return;
            }
            // Create payload
            const data = {
                phrase: document.getElementById('phrase').value.trim(),
                url: document.getElementById('url').value.trim(),
            };
            // Provide some user feedback
            const btn = document.getElementById('btn-save-bookmark');
            const btn_html = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = spinner + ' Saving ...';

            // Post the redirect
            fetch('https://startpage.philipnewborough.co.uk/api/redirects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': document.getElementById('apikey').value.trim(),
                    'user-uuid': document.getElementById('user_uuid').value.trim(),
                },
                body: JSON.stringify(data),
            })
                .then(response => response.json())
                .then(data => {
                    if(data.error){
                        // Notify user of error and reset button
                        notify_send(data.error, 'danger', 2);
                        btn.disabled = false;
                        btn.innerHTML = btn_html;
                    } else {
                        // Notify user and close extension
                        document.getElementById('redirectform').innerHTML = '<p>Redirect saved successfully!</p>';
                        setTimeout(() => {
                            window.close();
                        }, 2000);
                    }
                })
                .catch(() => {
                    // Notify user of error and reset button
                    notify_send('Error communicating with server. Try again later.', 'danger', 3);
                    btn.disabled = false;
                    btn.innerHTML = btn_html;
                });
        }
    });
});
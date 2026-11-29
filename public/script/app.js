// Browser-side behaviour for the assignment list.
(function () {
    function Start(){
        const deleteForms= document.querySelectorAll('.delete-form');
        deleteForms.forEach(function(form){
            form.addEventListener('submit',function(event) {
                const confirmed = window.confirm(
                    'Are you sure you want to delete this assignment?'
                );
                // Cancel stops the POST request and keeps the assignment.
                if (!confirmed) {
                    event.preventDefault();
                }
            });
        });
    }
    window.addEventListener('DOMContentLoaded', Start);
})();
function(instance, context) {
    if (instance.data && instance.data.interval) {
        clearInterval(instance.data.interval);
    }
    if (instance.data) {
        instance.data = {};
    }
}




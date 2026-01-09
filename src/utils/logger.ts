function log(object: any) {
    console.log(`[${new Date().toISOString()}] ${JSON.stringify(object, null, 2)}`);
}

export default log;
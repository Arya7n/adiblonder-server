function strictValidationPlugin(schema) {
    schema.pre('validate', function (next) {
      const paths = schema.paths;
  
      for (const key of Object.keys(this.toObject())) {
        if (!paths[key] && !schema.virtuals[key]) {
          this.invalidate(key, `Field "${key}" is not allowed`);
        }
      }
  
      next();
    });
  }
  
module.exports = {
    strictValidationPlugin
}
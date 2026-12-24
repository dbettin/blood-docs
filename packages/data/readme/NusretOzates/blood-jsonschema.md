# blood-jsonschema

Pure-Blood, zero-capability (`caps: []`) JSON Schema Draft 2020-12 meta-validator and instance validator, powered by Blood's linear-time `regex` package for `pattern`, `patternProperties`, and `propertyNames`.

## Install

```bash
blood pkg add github:NusretOzates/blood-jsonschema@v0.2.0 --name jsonschema
```

## Usage

```blood
let schema = std.json.Value.parse("{\"type\":\"object\",\"properties\":{\"answer\":{\"type\":\"string\",\"minLength\":1,\"pattern\":\"^[0-9]+$$\"},\"confidence\":{\"type\":\"number\",\"minimum\":0,\"maximum\":1}},\"required\":[\"answer\",\"confidence\"],\"additionalProperties\":false}")?

// Validate schema structure (strict = true enforces additionalProperties: false and all properties required)
jsonschema.check_schema(schema, true)?

// Validate an instance
let instance = std.json.Value.parse("{\"answer\":\"42\",\"confidence\":0.95}")?
assert jsonschema.is_valid(schema, instance)

for err in jsonschema.validate(schema, instance) {
    // err.path, err.message, err.format()
}
```

## Features

- **Zero host capabilities (`caps: []`)** and zero FFI (depends only on Blood's built-in `regex` package).
- **Draft 2020-12 keywords:** `type`, `const`, `enum`, `minimum`/`maximum`/`exclusiveMinimum`/`exclusiveMaximum`/`multipleOf`, `minLength`/`maxLength`/`pattern`, `items`/`prefixItems`/`minItems`/`maxItems`/`uniqueItems`, `properties`/`patternProperties`/`propertyNames`/`required`/`additionalProperties`/`minProperties`/`maxProperties`, `allOf`/`anyOf`/`oneOf`/`not`, `if`/`then`/`else`, boolean schemas, and local `#/...` `$ref` pointers.
- **Safe by default:** linear-time non-backtracking regex matching (ReDoS-resistant), rejects remote `$ref` / `$dynamicRef` URLs, and enforces `MAX_DEPTH = 64`.
- **OpenAI-style strict mode:** `check_schema(schema, true)` recursively enforces `additionalProperties: false` and complete `required` lists on object schemas.

## Development

```bash
blood pkg fetch
blood check
blood lint src/
blood test
```

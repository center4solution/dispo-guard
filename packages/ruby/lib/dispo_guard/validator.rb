# frozen_string_literal: true

# Rails usage: validates :email, dispo_guard: true
class DispoGuardValidator < ActiveModel::EachValidator
  def validate_each(record, attribute, value)
    return if value.blank?
    if DispoGuard.disposable?(value)
      record.errors.add(attribute, options[:message] || "uses a disposable email address")
    end
  end
end

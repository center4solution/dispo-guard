# frozen_string_literal: true

require "json"
require "set"

module DispoGuard
  VERSION = "1.1.1"

  def self.default_domains
    @default_domains ||= JSON.parse(File.read(File.join(__dir__, "dispo_guard", "domains.json"))).freeze
  end

  def self.get_domain(value)
    return "" unless value.is_a?(String)
    value.strip.downcase.split("@").last.to_s.chomp(".")
  end

  def self.normalize(list)
    Array(list).grep(String).map { |d| d.strip.downcase.delete_prefix("@").chomp(".") }.reject(&:empty?)
  end

  class Checker
    def initialize(include: [], exclude: [])
      @exclude = DispoGuard.normalize(exclude).to_set
      @domains = (DispoGuard.default_domains + DispoGuard.normalize(include)).to_set - @exclude
    end

    def domains
      @domains.to_a.sort
    end

    def disposable?(email_or_domain)
      domain = DispoGuard.get_domain(email_or_domain)
      return false if domain.empty? || matches?(@exclude, domain)
      matches?(@domains, domain)
    end

    private

    def matches?(set, domain)
      parts = domain.split(".")
      (0...(parts.length - 1)).any? { |i| set.include?(parts[i..].join(".")) }
    end
  end

  class << self
    attr_writer :include, :exclude

    # Global config, e.g. in a Rails initializer:
    #   DispoGuard.configure { |c| c.include = ["spam.xyz"]; c.exclude = ["33mail.com"] }
    def configure
      yield self
      @checker = nil
    end

    def checker
      @checker ||= Checker.new(include: @include || [], exclude: @exclude || [])
    end

    def disposable?(email_or_domain, include: nil, exclude: nil)
      return Checker.new(include: include || [], exclude: exclude || []).disposable?(email_or_domain) if include || exclude
      checker.disposable?(email_or_domain)
    end
  end
end

require_relative "dispo_guard/validator" if defined?(ActiveModel)
